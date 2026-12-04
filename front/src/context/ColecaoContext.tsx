import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { mensagemErro, statusErro } from "../api/api";
import { adicionarNaColecao, listarIdsDaColecao, removerDaColecao, type Colecao } from "../api/pessoal";
import { adicionarMusicaNaPlaylist, criarPlaylist, listarMinhasPlaylists, type DadosPlaylist } from "../api/playlists";
import type { Musica, PlaylistDetalhe, PlaylistResumo } from "../types";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

interface ColecaoCtx {
    curtidas: Set<number>;
    salvas: Set<number>;
    minhasPlaylists: PlaylistResumo[];
    /** Muda a curtida. Visitante: abre o login e curte depois de entrar. */
    alternarCurtida: (musica: Musica) => void;
    /** Salva/remove da biblioteca. Visitante: abre o login e salva depois de entrar. */
    alternarSalva: (musica: Musica) => void;
    adicionarNaPlaylist: (idPlaylist: number, musica: Musica) => Promise<void>;
    novaPlaylist: (dados: DadosPlaylist) => Promise<PlaylistDetalhe>;
    recarregarPlaylists: () => Promise<void>;
    /** Avisa as páginas abertas (Curtidas, Biblioteca) que algo mudou. */
    versao: number;
}

const Ctx = createContext<ColecaoCtx | null>(null);

export function ColecaoProvider({ children }: { children: ReactNode }) {
    const { usuario, exigirLogin } = useAuth();
    const { avisar } = useToast();
    const [curtidas, setCurtidas] = useState<Set<number>>(new Set());
    const [salvas, setSalvas] = useState<Set<number>>(new Set());
    const [minhasPlaylists, setMinhasPlaylists] = useState<PlaylistResumo[]>([]);
    const [versao, setVersao] = useState(0);

    // Trocou de usuário (entrou, saiu ou trocou de conta): começa do zero.
    const [dono, setDono] = useState(usuario?.idUsuario ?? null);
    if ((usuario?.idUsuario ?? null) !== dono) {
        setDono(usuario?.idUsuario ?? null);
        setCurtidas(new Set());
        setSalvas(new Set());
        setMinhasPlaylists([]);
    }

    // Espelhos para ler o valor atual dentro de ações executadas depois do login.
    const curtidasRef = useRef(curtidas);
    const salvasRef = useRef(salvas);
    useEffect(() => { curtidasRef.current = curtidas; }, [curtidas]);
    useEffect(() => { salvasRef.current = salvas; }, [salvas]);

    const recarregarPlaylists = useCallback(async () => {
        try {
            setMinhasPlaylists(await listarMinhasPlaylists());
        } catch {
            setMinhasPlaylists([]);
        }
    }, []);

    // Ao entrar, carrega o que é do usuário; ao sair, limpa.
    useEffect(() => {
        if (!usuario) return;
        let ativo = true;
        Promise.all([listarIdsDaColecao("Curtida"), listarIdsDaColecao("Biblioteca"), listarMinhasPlaylists()])
            .then(([idsCurtidas, idsSalvas, playlists]) => {
                if (!ativo) return;
                // Mescla com o que pode ter sido marcado enquanto carregava.
                setCurtidas((atual) => new Set([...idsCurtidas, ...atual]));
                setSalvas((atual) => new Set([...idsSalvas, ...atual]));
                setMinhasPlaylists(playlists);
            })
            .catch(() => undefined);
        return () => { ativo = false; };
    }, [usuario]);

    const definir = useCallback(async (colecao: Colecao, musica: Musica, adicionar: boolean) => {
        const setter = colecao === "Curtida" ? setCurtidas : setSalvas;
        const mudar = (incluir: boolean) => setter((atual) => {
            const novo = new Set(atual);
            if (incluir) novo.add(musica.idMusica); else novo.delete(musica.idMusica);
            return novo;
        });

        mudar(adicionar); // atualiza a tela na hora
        try {
            if (adicionar) await adicionarNaColecao(colecao, musica.idMusica);
            else await removerDaColecao(colecao, musica.idMusica);
            setVersao((v) => v + 1);
            if (colecao === "Biblioteca")
                avisar(adicionar ? "Salva na sua biblioteca." : "Removida da sua biblioteca.", "sucesso");
        } catch (erro) {
            mudar(!adicionar); // desfaz
            if (statusErro(erro) !== 401) avisar(mensagemErro(erro), "erro");
        }
    }, [avisar]);

    const alternarCurtida = useCallback((musica: Musica) => {
        // A intenção é decidida no clique: o visitante viu o coração vazio, então quer curtir.
        const curtir = !curtidasRef.current.has(musica.idMusica);
        exigirLogin(() => definir("Curtida", musica, curtir));
    }, [exigirLogin, definir]);

    const alternarSalva = useCallback((musica: Musica) => {
        const salvar = !salvasRef.current.has(musica.idMusica);
        exigirLogin(() => definir("Biblioteca", musica, salvar));
    }, [exigirLogin, definir]);

    const adicionarNaPlaylist = useCallback(async (idPlaylist: number, musica: Musica) => {
        try {
            const playlist = await adicionarMusicaNaPlaylist(idPlaylist, musica.idMusica);
            avisar(`“${musica.titulo}” foi para ${playlist.nome}.`, "sucesso");
            setVersao((v) => v + 1);
            await recarregarPlaylists();
        } catch (erro) {
            avisar(mensagemErro(erro), statusErro(erro) === 409 ? "info" : "erro");
        }
    }, [avisar, recarregarPlaylists]);

    const novaPlaylist = useCallback(async (dados: DadosPlaylist) => {
        const criada = await criarPlaylist(dados);
        await recarregarPlaylists();
        setVersao((v) => v + 1);
        return criada;
    }, [recarregarPlaylists]);

    const valor = useMemo<ColecaoCtx>(() => ({
        curtidas, salvas, minhasPlaylists, alternarCurtida, alternarSalva, adicionarNaPlaylist, novaPlaylist, recarregarPlaylists, versao
    }), [curtidas, salvas, minhasPlaylists, alternarCurtida, alternarSalva, adicionarNaPlaylist, novaPlaylist, recarregarPlaylists, versao]);

    return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useColecao() {
    const valor = useContext(Ctx);
    if (!valor) throw new Error("ColecaoProvider ausente");
    return valor;
}
