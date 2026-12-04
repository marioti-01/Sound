import { Link } from "react-router-dom";
import { useColecao } from "../context/ColecaoContext";
import { usePlayer } from "../context/PlayerContext";
import type { Musica } from "../types";
import { duracao } from "../utils/formatar";
import Capa from "./Capa";
import MenuMusica from "./MenuMusica";

function BotaoCurtir({ musica }: { musica: Musica }) {
    const { curtidas, alternarCurtida } = useColecao();
    const curtida = curtidas.has(musica.idMusica);
    return (
        <button
            type="button"
            className={`plain ${curtida ? "is-liked" : ""}`}
            aria-label={curtida ? `Descurtir ${musica.titulo}` : `Curtir ${musica.titulo}`}
            aria-pressed={curtida}
            onClick={() => alternarCurtida(musica)}
        >
            <i className={`fa-${curtida ? "solid" : "regular"} fa-heart`} />
        </button>
    );
}

/** Cartão de música (grades da Home e da Biblioteca). */
export function TrackCard({ musica, lista }: { musica: Musica; lista: Musica[] }) {
    const { tocar, atual, tocando, alternarPlay } = usePlayer();
    const ehAtual = atual?.idMusica === musica.idMusica;

    return (
        <article className={`track-card ${ehAtual ? "is-current" : ""}`}>
            <button
                type="button"
                className="cover-button"
                aria-label={ehAtual && tocando ? `Pausar ${musica.titulo}` : `Tocar ${musica.titulo}`}
                onClick={() => (ehAtual ? alternarPlay() : tocar(musica, lista))}
            >
                <Capa src={musica.imagemCapa} semente={musica.idMusica} />
                <span><i className={`fa-solid ${ehAtual && tocando ? "fa-pause" : "fa-play"}`} /></span>
            </button>
            <div className="track-meta">
                <div>
                    <b title={musica.titulo}>{musica.titulo}</b>
                    <Link to={`/artista/${musica.artista.idArtista}`}><small>{musica.artista.nome}</small></Link>
                </div>
                <BotaoCurtir musica={musica} />
            </div>
        </article>
    );
}

/** Linha de música (listas do Explorar, playlists, álbuns, curtidas, histórico). */
export function TrackRow({ musica, indice, lista, detalhe, extra }: {
    musica: Musica;
    indice: number;
    lista: Musica[];
    detalhe?: string;
    extra?: { texto: string; icone: string; acao: () => void };
}) {
    const { tocar, atual, tocando, alternarPlay } = usePlayer();
    const ehAtual = atual?.idMusica === musica.idMusica;

    return (
        <div className={`track-row ${ehAtual ? "active-track" : ""} ${musica.possuiAudio ? "" : "sem-audio"}`}>
            <button
                type="button"
                className="track-index"
                aria-label={ehAtual && tocando ? `Pausar ${musica.titulo}` : `Tocar ${musica.titulo}`}
                onClick={() => (ehAtual ? alternarPlay() : tocar(musica, lista))}
            >
                <span className="numero">{ehAtual && tocando ? <i className="fa-solid fa-volume-high" /> : indice + 1}</span>
                <i className={`fa-solid ${ehAtual && tocando ? "fa-pause" : "fa-play"} hover-play`} />
            </button>
            <Capa src={musica.imagemCapa} semente={musica.idMusica} className="row-capa" />
            <div className="row-track-title">
                <b>{musica.titulo}</b>
                <small>
                    <Link to={`/artista/${musica.artista.idArtista}`}>{musica.artista.nome}</Link>
                    {!musica.possuiAudio && <span className="tag-sem-audio">sem áudio</span>}
                </small>
            </div>
            <span className="row-album">
                {musica.album
                    ? <Link to={`/album/${musica.artista.idArtista}/${encodeURIComponent(musica.album)}`}>{musica.album}</Link>
                    : "—"}
            </span>
            <span className="row-genre">{detalhe ?? musica.generos.map((g) => g.nome).join(", ")}</span>
            <BotaoCurtir musica={musica} />
            <span className="duration">{duracao(musica.duracao)}</span>
            <MenuMusica musica={musica} extra={extra} />
        </div>
    );
}

export function ListaMusicas({ musicas, detalhes, extra }: {
    musicas: Musica[];
    detalhes?: (musica: Musica, indice: number) => string;
    extra?: (musica: Musica, indice: number) => { texto: string; icone: string; acao: () => void } | undefined;
}) {
    return (
        <div className="track-list">
            <div className="track-head" aria-hidden="true">
                <span>#</span><span /><span>Título</span><span className="row-album">Álbum</span>
                <span className="row-genre">{detalhes ? "Quando" : "Gênero"}</span><span /><span className="duration"><i className="fa-regular fa-clock" /></span><span />
            </div>
            {musicas.map((m, i) => (
                <TrackRow key={`${m.idMusica}-${i}`} musica={m} indice={i} lista={musicas} detalhe={detalhes?.(m, i)} extra={extra?.(m, i)} />
            ))}
        </div>
    );
}
