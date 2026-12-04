import { Link, useParams } from "react-router-dom";
import { buscarAlbum } from "../api/catalogo";
import AppShell from "../components/AppShell";
import Cabecalho from "../components/Cabecalho";
import { Carregando, Vazio } from "../components/Carregando";
import { ListaMusicas } from "../components/Musicas";
import { usePlayer } from "../context/PlayerContext";
import { duracaoLonga, plural } from "../utils/formatar";
import { useCarregar } from "../utils/useCarregar";

export default function Album() {
    const params = useParams();
    const idArtista = Number(params.idArtista);
    const nome = params.nome ?? "";
    const { tocarLista } = usePlayer();
    const album = useCarregar(() => buscarAlbum(idArtista, nome), [idArtista, nome]);

    if (album.carregando) return <AppShell><Carregando /></AppShell>;
    if (album.erro || !album.dados) return <AppShell><Vazio icone="fa-compact-disc" titulo="Álbum não encontrado" texto={album.erro ?? undefined} /></AppShell>;

    const a = album.dados;
    return (
        <AppShell>
            <Cabecalho
                tipo="ÁLBUM"
                titulo={a.nome}
                capa={a.capa}
                semente={a.nome.length + idArtista}
                icone="fa-compact-disc"
                linhas={[
                    <><Link to={`/artista/${a.artista.idArtista}`} className="link-forte">{a.artista.nome}</Link> · {a.ano} · {plural(a.quantidadeMusicas, "música", "músicas")} · {duracaoLonga(a.duracaoTotal)}</>
                ]}
            >
                <button type="button" className="red-cta" onClick={() => tocarLista(a.musicas)}><i className="fa-solid fa-play" /> Tocar álbum</button>
            </Cabecalho>
            <ListaMusicas musicas={a.musicas} />
        </AppShell>
    );
}
