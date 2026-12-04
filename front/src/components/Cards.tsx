import { Link } from "react-router-dom";
import type { AlbumResumo, Artista, PlaylistResumo } from "../types";
import { plural } from "../utils/formatar";
import Capa from "./Capa";

export function PlaylistTile({ playlist, aoTocar }: { playlist: PlaylistResumo; aoTocar?: () => void }) {
    return (
        <article className="playlist-tile">
            <Link to={`/playlist/${playlist.idPlaylist}`} className="tile-link" aria-label={`Abrir playlist ${playlist.nome}`}>
                <Capa src={playlist.capa} semente={playlist.idPlaylist} icone="fa-list" className="tile-capa" />
            </Link>
            <div className="tile-info">
                {aoTocar && (
                    <button type="button" className="mini-play" aria-label={`Tocar ${playlist.nome}`} onClick={aoTocar}>
                        <i className="fa-solid fa-play" />
                    </button>
                )}
                <div>
                    <b>{playlist.nome}</b>
                    <small>{playlist.descricao || `${plural(playlist.quantidadeMusicas, "música", "músicas")} · por ${playlist.nomeDono}`}</small>
                </div>
            </div>
        </article>
    );
}

export function AlbumCard({ album }: { album: AlbumResumo }) {
    return (
        <Link to={`/album/${album.artista.idArtista}/${encodeURIComponent(album.nome)}`} className="album-card">
            <Capa src={album.capa} semente={album.nome.length + album.artista.idArtista} icone="fa-compact-disc" />
            <b title={album.nome}>{album.nome}</b>
            <small>{album.ano} · {album.artista.nome}</small>
        </Link>
    );
}

export function ArtistaCard({ artista }: { artista: Artista }) {
    const iniciais = artista.nome.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
    return (
        <Link to={`/artista/${artista.idArtista}`} className="artista-card">
            <div className="artista-avatar" style={{ background: `linear-gradient(135deg, hsl(${(artista.idArtista * 37) % 20 + 345} 80% 32%), #120a0c)` }}>
                {iniciais}
            </div>
            <b>{artista.nome}</b>
            <small>Artista</small>
        </Link>
    );
}
