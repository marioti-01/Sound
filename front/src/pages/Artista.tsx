import { useParams } from "react-router-dom";
import { buscarArtista, listarAlbuns, listarMusicas } from "../api/catalogo";
import AppShell from "../components/AppShell";
import Cabecalho from "../components/Cabecalho";
import { AlbumCard } from "../components/Cards";
import { Carregando, Vazio } from "../components/Carregando";
import { ListaMusicas } from "../components/Musicas";
import { usePlayer } from "../context/PlayerContext";
import { duracaoLonga, plural } from "../utils/formatar";
import { useCarregar } from "../utils/useCarregar";

export default function Artista() {
    const id = Number(useParams().id);
    const { tocarLista } = usePlayer();

    const artista = useCarregar(() => buscarArtista(id), [id]);
    const musicas = useCarregar(() => listarMusicas({ idArtista: id, tamanhoPagina: 100, ordenar: "lancamento" }), [id]);
    const albuns = useCarregar(() => listarAlbuns({ idArtista: id, limite: 50 }), [id]);

    if (artista.carregando) return <AppShell><Carregando /></AppShell>;
    if (artista.erro || !artista.dados) return <AppShell><Vazio icone="fa-microphone-slash" titulo="Artista não encontrado" texto={artista.erro ?? undefined} /></AppShell>;

    const lista = musicas.dados?.items ?? [];
    const capa = lista.find((m) => m.imagemCapa)?.imagemCapa;

    return (
        <AppShell>
            <Cabecalho
                tipo="ARTISTA"
                titulo={artista.dados.nome}
                capa={capa}
                semente={id}
                icone="fa-microphone"
                redonda
                linhas={[`${plural(lista.length, "música", "músicas")} · ${plural(albuns.dados?.length ?? 0, "álbum", "álbuns")} · ${duracaoLonga(lista.reduce((s, m) => s + m.duracao, 0))}`]}
            >
                <button type="button" className="red-cta" disabled={!lista.length} onClick={() => tocarLista(lista)}><i className="fa-solid fa-play" /> Tocar</button>
            </Cabecalho>

            <section className="content-section">
                <div className="section-heading"><h2>Músicas</h2></div>
                {musicas.carregando ? <Carregando /> : lista.length ? <ListaMusicas musicas={lista} /> : <p className="muted">Nenhuma música deste artista ainda.</p>}
            </section>

            {(albuns.dados?.length ?? 0) > 0 && (
                <section className="content-section">
                    <div className="section-heading"><h2>Álbuns</h2></div>
                    <div className="music-grid">{albuns.dados!.map((a) => <AlbumCard key={a.nome} album={a} />)}</div>
                </section>
            )}
        </AppShell>
    );
}
