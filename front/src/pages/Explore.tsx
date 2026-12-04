import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { listarAlbuns, listarArtistas, listarGeneros, listarMusicas } from "../api/catalogo";
import { buscarPlaylist, listarPlaylistsPublicas } from "../api/playlists";
import { mensagemErro } from "../api/api";
import AppShell from "../components/AppShell";
import { AlbumCard, ArtistaCard, PlaylistTile } from "../components/Cards";
import { Carregando, TituloPagina, Vazio } from "../components/Carregando";
import { ListaMusicas } from "../components/Musicas";
import { usePlayer } from "../context/PlayerContext";
import { useToast } from "../context/ToastContext";
import type { Musica } from "../types";
import { plural } from "../utils/formatar";
import { useCarregar } from "../utils/useCarregar";

type Aba = "musicas" | "artistas" | "albuns" | "playlists";
const ABAS: { id: Aba; texto: string }[] = [
    { id: "musicas", texto: "Músicas" },
    { id: "artistas", texto: "Artistas" },
    { id: "albuns", texto: "Álbuns" },
    { id: "playlists", texto: "Playlists" }
];
const POR_PAGINA = 20;

export default function Explore() {
    const [params, setParams] = useSearchParams();
    const busca = params.get("busca") ?? "";
    const idGenero = params.get("genero") ? Number(params.get("genero")) : undefined;
    const aba = (ABAS.some((a) => a.id === params.get("aba")) ? params.get("aba") : "musicas") as Aba;

    const [texto, setTexto] = useState(busca);
    const chave = `${busca}|${idGenero ?? ""}`;
    // Resultado guardado junto com a busca que o gerou: se a busca mudou, ainda está carregando.
    const [resultado, setResultado] = useState<{ chave: string; musicas: Musica[]; total: number; pagina: number; erro: string | null } | null>(null);
    const [carregandoMais, setCarregandoMais] = useState(false);
    const atualizado = resultado?.chave === chave;
    const musicas = atualizado ? resultado.musicas : [];
    const total = atualizado ? resultado.total : 0;
    const pagina = atualizado ? resultado.pagina : 1;
    const erro = atualizado ? resultado.erro : null;
    const carregandoMusicas = !atualizado || carregandoMais;
    const { tocarLista } = usePlayer();
    const { avisar } = useToast();

    const generos = useCarregar(listarGeneros, []);
    const artistas = useCarregar(() => (aba === "artistas" ? listarArtistas(busca) : Promise.resolve([])), [aba, busca]);
    const albuns = useCarregar(() => (aba === "albuns" ? listarAlbuns({ busca, limite: 48 }) : Promise.resolve([])), [aba, busca]);
    const playlists = useCarregar(() => (aba === "playlists" ? listarPlaylistsPublicas(48, busca) : Promise.resolve([])), [aba, busca]);

    // Espera o usuário parar de digitar para atualizar a URL (e a busca).
    useEffect(() => {
        const timer = window.setTimeout(() => {
            if (texto === busca) return;
            const novo = new URLSearchParams(params);
            if (texto) novo.set("busca", texto); else novo.delete("busca");
            setParams(novo, { replace: true });
        }, 350);
        return () => window.clearTimeout(timer);
    }, [texto, busca, params, setParams]);

    // Primeira página de músicas sempre que a busca ou o gênero mudarem.
    useEffect(() => {
        let ativo = true;
        listarMusicas({ busca, idGenero, pagina: 1, tamanhoPagina: POR_PAGINA })
            .then((r) => { if (ativo) setResultado({ chave, musicas: r.items, total: r.total, pagina: 1, erro: null }); })
            .catch((falha) => { if (ativo) setResultado({ chave, musicas: [], total: 0, pagina: 1, erro: mensagemErro(falha) }); });
        return () => { ativo = false; };
    }, [busca, idGenero, chave]);

    async function carregarMais() {
        setCarregandoMais(true);
        try {
            const r = await listarMusicas({ busca, idGenero, pagina: pagina + 1, tamanhoPagina: POR_PAGINA });
            setResultado((atual) => atual && atual.chave === chave
                ? { ...atual, musicas: [...atual.musicas, ...r.items], total: r.total, pagina: pagina + 1 }
                : atual);
        } catch (falha) {
            avisar(mensagemErro(falha), "erro");
        } finally {
            setCarregandoMais(false);
        }
    }

    function mudarParam(chave: string, valor?: string) {
        const novo = new URLSearchParams(params);
        if (valor) novo.set(chave, valor); else novo.delete(chave);
        setParams(novo, { replace: true });
    }

    async function tocarPlaylist(id: number) {
        try {
            const detalhe = await buscarPlaylist(id);
            tocarLista(detalhe.musicas.map((i) => i.musica));
        } catch (falha) {
            avisar(mensagemErro(falha), "erro");
        }
    }

    return (
        <AppShell>
            <TituloPagina eyebrow="DESCUBRA SEU PRÓXIMO SOM" titulo="Explorar" texto="Encontre músicas, artistas e sons que combinam com você." />

            <div className="searchbar wide" role="search">
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
                <input placeholder="Buscar músicas, artistas, álbuns..." aria-label="Buscar" value={texto} onChange={(e) => setTexto(e.target.value)} />
                {texto && <button type="button" className="plain" aria-label="Limpar busca" onClick={() => setTexto("")}><i className="fa-solid fa-xmark" /></button>}
            </div>

            <div className="abas" role="tablist">
                {ABAS.map((a) => (
                    <button key={a.id} role="tab" aria-selected={aba === a.id} className={aba === a.id ? "active" : ""} onClick={() => mudarParam("aba", a.id === "musicas" ? undefined : a.id)}>
                        {a.texto}
                    </button>
                ))}
            </div>

            {aba === "musicas" && (
                <>
                    <div className="filter-chips" role="group" aria-label="Filtrar por gênero">
                        <button className={!idGenero ? "active" : ""} onClick={() => mudarParam("genero")}>Todos</button>
                        {(generos.dados ?? []).map((g) => (
                            <button key={g.idGenero} className={idGenero === g.idGenero ? "active" : ""} onClick={() => mudarParam("genero", String(g.idGenero))}>{g.nome}</button>
                        ))}
                    </div>
                    <div className="section-heading">
                        <h2>{busca ? "Resultados da busca" : idGenero ? generos.dados?.find((g) => g.idGenero === idGenero)?.nome ?? "Gênero" : "Todas as músicas"}</h2>
                        <div className="heading-acoes">
                            <span className="muted">{plural(total, "faixa", "faixas")}</span>
                            {musicas.length > 0 && <button type="button" className="red-cta pequeno" onClick={() => tocarLista(musicas)}><i className="fa-solid fa-play" /> Tocar</button>}
                        </div>
                    </div>
                    {erro ? <Vazio icone="fa-plug-circle-xmark" titulo="Não deu para carregar" texto={erro} />
                        : !carregandoMusicas && musicas.length === 0 ? <Vazio icone="fa-magnifying-glass" titulo="Nada encontrado" texto="Tente outro nome de música ou artista." />
                            : <ListaMusicas musicas={musicas} />}
                    {carregandoMusicas && <Carregando />}
                    {!carregandoMusicas && musicas.length < total && (
                        <div className="carregar-mais"><button type="button" className="ghost-btn" onClick={() => void carregarMais()}>Carregar mais</button></div>
                    )}
                </>
            )}

            {aba === "artistas" && (artistas.carregando ? <Carregando /> : (artistas.dados?.length ?? 0) === 0
                ? <Vazio icone="fa-microphone" titulo="Nenhum artista encontrado" />
                : <div className="music-grid espaco-topo">{artistas.dados!.map((a) => <ArtistaCard key={a.idArtista} artista={a} />)}</div>)}

            {aba === "albuns" && (albuns.carregando ? <Carregando /> : (albuns.dados?.length ?? 0) === 0
                ? <Vazio icone="fa-compact-disc" titulo="Nenhum álbum encontrado" />
                : <div className="music-grid espaco-topo">{albuns.dados!.map((a) => <AlbumCard key={`${a.artista.idArtista}-${a.nome}`} album={a} />)}</div>)}

            {aba === "playlists" && (playlists.carregando ? <Carregando /> : (playlists.dados?.length ?? 0) === 0
                ? <Vazio icone="fa-list" titulo="Nenhuma playlist pública encontrada" />
                : <div className="playlist-grid espaco-topo">{playlists.dados!.map((p) => <PlaylistTile key={p.idPlaylist} playlist={p} aoTocar={() => void tocarPlaylist(p.idPlaylist)} />)}</div>)}
        </AppShell>
    );
}
