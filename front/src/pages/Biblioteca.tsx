import { useState } from "react";
import { Link } from "react-router-dom";
import { listarColecao } from "../api/pessoal";
import AppShell from "../components/AppShell";
import { PlaylistTile } from "../components/Cards";
import { Carregando, TituloPagina } from "../components/Carregando";
import { ListaMusicas } from "../components/Musicas";
import PlaylistModal from "../components/PlaylistModal";
import { SomenteLogado } from "../components/Protecao";
import { useColecao } from "../context/ColecaoContext";
import { plural } from "../utils/formatar";
import { useCarregar } from "../utils/useCarregar";

function Conteudo() {
    const { minhasPlaylists, curtidas, versao } = useColecao();
    const [criando, setCriando] = useState(false);
    const salvas = useCarregar(() => listarColecao("Biblioteca"), [versao]);
    const musicas = (salvas.dados ?? []).map((i) => i.musica);

    return (
        <>
            <TituloPagina eyebrow="SEU ESPAÇO MUSICAL" titulo="Sua Biblioteca" texto="Tudo o que você guardou para ouvir depois.">
                <button type="button" className="red-cta" onClick={() => setCriando(true)}><i className="fa-solid fa-plus" /> Nova playlist</button>
            </TituloPagina>

            <div className="library-resumo">
                <Link to="/curtidas" className="library-feature">
                    <i className="fa-solid fa-heart" />
                    <div><b>Músicas curtidas</b><span>{plural(curtidas.size, "música", "músicas")}</span></div>
                </Link>
                <div className="library-feature neutro">
                    <i className="fa-solid fa-bookmark" />
                    <div><b>Músicas salvas</b><span>{plural(musicas.length, "música", "músicas")}</span></div>
                </div>
                <div className="library-feature neutro">
                    <i className="fa-solid fa-list" />
                    <div><b>Suas playlists</b><span>{plural(minhasPlaylists.length, "playlist", "playlists")}</span></div>
                </div>
            </div>

            <section className="content-section">
                <div className="section-heading"><h2>Suas playlists</h2></div>
                <div className="playlist-grid">
                    {minhasPlaylists.map((p) => <PlaylistTile key={p.idPlaylist} playlist={p} />)}
                    <button type="button" className="playlist-nova" onClick={() => setCriando(true)}>
                        <span><i className="fa-solid fa-plus" /></span>
                        Criar playlist
                    </button>
                </div>
            </section>

            <section className="content-section">
                <div className="section-heading"><h2>Músicas salvas</h2></div>
                {salvas.carregando && !salvas.dados ? <Carregando /> : musicas.length
                    ? <ListaMusicas musicas={musicas} />
                    : <p className="muted">Nenhuma música salva ainda. Use “Salvar na biblioteca” no menu “...” de uma música.</p>}
            </section>

            {criando && <PlaylistModal aoFechar={() => setCriando(false)} />}
        </>
    );
}

export default function Biblioteca() {
    return <AppShell><SomenteLogado recurso="sua biblioteca"><Conteudo /></SomenteLogado></AppShell>;
}
