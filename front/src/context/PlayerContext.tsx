import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { mensagemErro, statusErro } from "../api/api";
import { reproduzirMusica } from "../api/catalogo";
import type { Musica } from "../types";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

export type ModoRepetir = "nao" | "todas" | "uma";

interface PlayerCtx {
    atual: Musica | null;
    fila: Musica[];
    indice: number;
    tocando: boolean;
    carregando: boolean;
    tempo: number;
    duracaoAudio: number;
    volume: number;
    mudo: boolean;
    aleatorio: boolean;
    repetir: ModoRepetir;
    filaAberta: boolean;
    /** Toca a música (e usa a lista como fila). Visitante: abre o login e toca depois de entrar. */
    tocar: (musica: Musica, lista?: Musica[]) => void;
    /** Toca a lista do começo (ou do índice informado). */
    tocarLista: (lista: Musica[], inicio?: number) => void;
    alternarPlay: () => void;
    proxima: () => void;
    anterior: () => void;
    irPara: (segundos: number) => void;
    definirVolume: (volume: number) => void;
    alternarMudo: () => void;
    alternarAleatorio: () => void;
    alternarRepetir: () => void;
    adicionarAFila: (musica: Musica) => void;
    tocarDaFila: (indice: number) => void;
    removerDaFila: (indice: number) => void;
    limparProximas: () => void;
    setFilaAberta: (aberta: boolean) => void;
}

const Ctx = createContext<PlayerCtx | null>(null);

function volumeSalvo() {
    const valor = Number(localStorage.getItem("sound-volume"));
    return Number.isFinite(valor) && valor >= 0 && valor <= 1 && localStorage.getItem("sound-volume") !== null ? valor : 0.7;
}

export function PlayerProvider({ children }: { children: ReactNode }) {
    const { usuario, exigirLogin } = useAuth();
    const { avisar } = useToast();

    const audioRef = useRef<HTMLAudioElement | null>(null);
    const pedidoAtual = useRef(0);

    const [estado, setEstado] = useState<{ fila: Musica[]; indice: number }>({ fila: [], indice: -1 });
    const [tocando, setTocando] = useState(false);
    const [carregando, setCarregando] = useState(false);
    const [tempo, setTempo] = useState(0);
    const [duracaoAudio, setDuracaoAudio] = useState(0);
    const [volume, setVolume] = useState(volumeSalvo);
    const [mudo, setMudo] = useState(false);
    const [aleatorio, setAleatorio] = useState(false);
    const [repetir, setRepetir] = useState<ModoRepetir>("nao");
    const [filaAberta, setFilaAberta] = useState(false);

    // Espelhos para os eventos do <audio>, que são registrados uma vez só.
    const estadoRef = useRef(estado);
    const repetirRef = useRef(repetir);
    const aleatorioRef = useRef(aleatorio);
    useEffect(() => { estadoRef.current = estado; }, [estado]);
    useEffect(() => { repetirRef.current = repetir; }, [repetir]);
    useEffect(() => { aleatorioRef.current = aleatorio; }, [aleatorio]);

    const atual = estado.indice >= 0 ? estado.fila[estado.indice] ?? null : null;

    /** Pede o áudio para a API (exige login, grava o histórico) e começa a tocar. */
    const carregar = useCallback(async (musica: Musica) => {
        const audio = audioRef.current;
        if (!audio) return;
        const pedido = ++pedidoAtual.current;

        setCarregando(true);
        setTempo(0);
        setDuracaoAudio(musica.duracao);
        try {
            const url = await reproduzirMusica(musica.idMusica);
            if (pedido !== pedidoAtual.current) return; // o usuário já escolheu outra música
            audio.src = url;
            audio.currentTime = 0;
            await audio.play();
        } catch (erro) {
            if (pedido !== pedidoAtual.current) return;
            if (erro instanceof DOMException) {
                if (erro.name !== "AbortError") avisar("Não foi possível tocar este áudio.", "erro");
            } else if (statusErro(erro) !== 401) {
                avisar(mensagemErro(erro, "Não foi possível tocar esta música."), "erro");
            }
            setTocando(false);
        } finally {
            if (pedido === pedidoAtual.current) setCarregando(false);
        }
    }, [avisar]);

    /** Procura, a partir de "inicio", a próxima música da fila que tem áudio. */
    const indiceComAudio = (fila: Musica[], inicio: number, passo: 1 | -1, circular: boolean) => {
        for (let i = 0, pos = inicio; i < fila.length; i++, pos += passo) {
            if (pos < 0 || pos >= fila.length) {
                if (!circular) return -1;
                pos = (pos + fila.length) % fila.length;
            }
            if (fila[pos].possuiAudio) return pos;
        }
        return -1;
    };

    const irParaIndice = useCallback((fila: Musica[], indice: number) => {
        setEstado({ fila, indice });
        void carregar(fila[indice]);
    }, [carregar]);

    const proximaInterna = useCallback((automatico: boolean) => {
        const { fila, indice } = estadoRef.current;
        if (fila.length === 0) return;

        let destino: number;
        if (aleatorioRef.current && fila.length > 1) {
            const candidatos = fila.map((_, i) => i).filter((i) => i !== indice && fila[i].possuiAudio);
            destino = candidatos.length ? candidatos[Math.floor(Math.random() * candidatos.length)] : -1;
        } else {
            destino = indiceComAudio(fila, indice + 1, 1, repetirRef.current === "todas");
        }

        if (destino < 0) {
            if (automatico) {
                audioRef.current?.pause();
                if (audioRef.current) audioRef.current.currentTime = 0;
            } else {
                avisar("Você chegou ao fim da fila.", "info");
            }
            return;
        }
        irParaIndice(fila, destino);
    }, [avisar, irParaIndice]);

    // Cria o elemento de áudio uma vez.
    useEffect(() => {
        const audio = new Audio();
        audio.preload = "auto";
        audioRef.current = audio;

        const aoTempo = () => setTempo(audio.currentTime);
        const aoMetadados = () => { if (Number.isFinite(audio.duration)) setDuracaoAudio(audio.duration); };
        const aoTocar = () => setTocando(true);
        const aoPausar = () => setTocando(false);

        audio.addEventListener("timeupdate", aoTempo);
        audio.addEventListener("loadedmetadata", aoMetadados);
        audio.addEventListener("play", aoTocar);
        audio.addEventListener("pause", aoPausar);

        return () => {
            audio.pause();
            audio.removeEventListener("timeupdate", aoTempo);
            audio.removeEventListener("loadedmetadata", aoMetadados);
            audio.removeEventListener("play", aoTocar);
            audio.removeEventListener("pause", aoPausar);
            audioRef.current = null;
        };
    }, []);

    // Fim da música: repete, passa para a próxima ou para.
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        const aoTerminar = () => {
            if (repetirRef.current === "uma") {
                audio.currentTime = 0;
                void audio.play();
            } else {
                proximaInterna(true);
            }
        };
        audio.addEventListener("ended", aoTerminar);
        return () => audio.removeEventListener("ended", aoTerminar);
    }, [proximaInterna]);

    useEffect(() => {
        if (audioRef.current) audioRef.current.volume = mudo ? 0 : volume;
        localStorage.setItem("sound-volume", String(volume));
    }, [volume, mudo]);

    // Saiu da conta: esvazia a fila (durante a renderização) e para o áudio (no efeito).
    const [logado, setLogado] = useState(Boolean(usuario));
    if (Boolean(usuario) !== logado) {
        setLogado(Boolean(usuario));
        if (!usuario) {
            setEstado({ fila: [], indice: -1 });
            setTocando(false);
            setTempo(0);
            setFilaAberta(false);
        }
    }

    useEffect(() => {
        if (usuario) return;
        pedidoAtual.current++;
        const audio = audioRef.current;
        if (audio && audio.src) {
            audio.pause();
            audio.removeAttribute("src");
            audio.load();
        }
    }, [usuario]);

    const tocar = useCallback((musica: Musica, lista?: Musica[]) => {
        exigirLogin(() => {
            if (!musica.possuiAudio) {
                avisar(`“${musica.titulo}” ainda não tem áudio.`, "info");
                return;
            }
            // A fila só leva as músicas que têm áudio.
            const comAudio = (lista ?? []).filter((m) => m.possuiAudio);
            const fila = comAudio.some((m) => m.idMusica === musica.idMusica) ? comAudio : [musica];
            irParaIndice(fila, fila.findIndex((m) => m.idMusica === musica.idMusica));
        });
    }, [exigirLogin, avisar, irParaIndice]);

    const tocarLista = useCallback((lista: Musica[], inicio = 0) => {
        exigirLogin(() => {
            const comAudio = lista.slice(inicio).filter((m) => m.possuiAudio);
            if (comAudio.length === 0) {
                avisar("Nenhuma música desta lista tem áudio ainda.", "info");
                return;
            }
            irParaIndice(comAudio, 0);
        });
    }, [exigirLogin, avisar, irParaIndice]);

    const alternarPlay = useCallback(() => {
        exigirLogin(() => {
            const audio = audioRef.current;
            const { fila, indice } = estadoRef.current;
            if (!audio || indice < 0) return;
            if (!audio.src) {
                void carregar(fila[indice]);
            } else if (audio.paused) {
                void audio.play().catch(() => avisar("Não foi possível tocar este áudio.", "erro"));
            } else {
                audio.pause();
            }
        });
    }, [exigirLogin, carregar, avisar]);

    const proxima = useCallback(() => exigirLogin(() => proximaInterna(false)), [exigirLogin, proximaInterna]);

    const anterior = useCallback(() => {
        exigirLogin(() => {
            const audio = audioRef.current;
            const { fila, indice } = estadoRef.current;
            if (!audio || indice < 0) return;
            if (audio.currentTime > 3) {
                audio.currentTime = 0;
                return;
            }
            const destino = indiceComAudio(fila, indice - 1, -1, repetirRef.current === "todas");
            if (destino < 0) audio.currentTime = 0;
            else irParaIndice(fila, destino);
        });
    }, [exigirLogin, irParaIndice]);

    const irPara = useCallback((segundos: number) => {
        const audio = audioRef.current;
        if (audio && audio.src) audio.currentTime = segundos;
        setTempo(segundos);
    }, []);

    const adicionarAFila = useCallback((musica: Musica) => {
        exigirLogin(() => {
            if (!musica.possuiAudio) {
                avisar(`“${musica.titulo}” ainda não tem áudio.`, "info");
                return;
            }
            const { fila, indice } = estadoRef.current;
            if (indice < 0) {
                irParaIndice([musica], 0);
                return;
            }
            setEstado({ fila: [...fila, musica], indice });
            avisar(`“${musica.titulo}” entrou na fila.`, "sucesso");
        });
    }, [exigirLogin, avisar, irParaIndice]);

    const tocarDaFila = useCallback((i: number) => {
        const { fila } = estadoRef.current;
        if (fila[i]?.possuiAudio) irParaIndice(fila, i);
    }, [irParaIndice]);

    const removerDaFila = useCallback((i: number) => {
        setEstado(({ fila, indice }) => {
            if (i === indice) return { fila, indice };
            return { fila: fila.filter((_, pos) => pos !== i), indice: i < indice ? indice - 1 : indice };
        });
    }, []);

    const limparProximas = useCallback(() => {
        setEstado(({ fila, indice }) => ({ fila: fila.slice(0, indice + 1), indice }));
    }, []);

    const valor = useMemo<PlayerCtx>(() => ({
        atual,
        fila: estado.fila,
        indice: estado.indice,
        tocando,
        carregando,
        tempo,
        duracaoAudio,
        volume,
        mudo,
        aleatorio,
        repetir,
        filaAberta,
        tocar,
        tocarLista,
        alternarPlay,
        proxima,
        anterior,
        irPara,
        definirVolume: (v: number) => { setVolume(v); if (v > 0) setMudo(false); },
        alternarMudo: () => setMudo((m) => !m),
        alternarAleatorio: () => setAleatorio((a) => !a),
        alternarRepetir: () => setRepetir((r) => (r === "nao" ? "todas" : r === "todas" ? "uma" : "nao")),
        adicionarAFila,
        tocarDaFila,
        removerDaFila,
        limparProximas,
        setFilaAberta
    }), [atual, estado, tocando, carregando, tempo, duracaoAudio, volume, mudo, aleatorio, repetir, filaAberta,
        tocar, tocarLista, alternarPlay, proxima, anterior, irPara, adicionarAFila, tocarDaFila, removerDaFila, limparProximas]);

    return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePlayer() {
    const valor = useContext(Ctx);
    if (!valor) throw new Error("PlayerProvider ausente");
    return valor;
}
