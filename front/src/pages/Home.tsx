import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { buscarPlaylist } from "../api/playlists";
import { listarAlbuns, listarArtistas, listarGeneros, listarMusicas } from "../api/catalogo";
import { listarPlaylistsPublicas } from "../api/playlists";
import AppShell from "../components/AppShell";
import { AlbumCard, ArtistaCard, PlaylistTile } from "../components/Cards";
import { Carregando } from "../components/Carregando";
import { TrackCard } from "../components/Musicas";
import { useAuth } from "../context/AuthContext";
import { usePlayer } from "../context/PlayerContext";
import { useToast } from "../context/ToastContext";
import { mensagemErro } from "../api/api";
import { useCarregar } from "../utils/useCarregar";

const SLIDES = [
    { titulo: "Descubra novas músicas no", texto: "Explore, curta e viva a música como nunca." },
    { titulo: "Sua próxima música favorita está no", texto: "Monte playlists e leve seu som para qualquer lugar." },
    { titulo: "Explore novos sons com o", texto: "Artistas, álbuns e gêneros esperando por você." }
];

// Ícone e foto de fundo para os gêneros mais comuns (os outros usam o fundo padrão).
const VISUAL_GENERO: Record<string, { icone: string; foto?: string }> = {
    Pop: { icone: "fa-star", foto: "photo-1516280440614-37939bbacd81" },
    Rock: { icone: "fa-guitar", foto: "photo-1470225620780-dba8ba36b745" },
    "Hip Hop": { icone: "fa-microphone", foto: "photo-1506157786151-b8491531f063" },
    Rap: { icone: "fa-microphone", foto: "photo-1506157786151-b8491531f063" },
    Eletrônica: { icone: "fa-wave-square", foto: "photo-1492684223066-81342ee5ff30" },
    MPB: { icone: "fa-umbrella-beach", foto: "photo-1470252649378-9c29740c9fa8" },
    Samba: { icone: "fa-drum" },
    Sertanejo: { icone: "fa-hat-cowboy" },
    Jazz: { icone: "fa-music" },
    Clássica: { icone: "fa-music" },
    Reggae: { icone: "fa-sun" },
    Gospel: { icone: "fa-hands-praying" }
};

export default function Home() {
    const [slide, setSlide] = useState(0);
    const [busca, setBusca] = useState("");
    const navigate = useNavigate();
    const { hash } = useLocation();
    const { usuario } = useAuth();
    const { tocarLista } = usePlayer();
    const { avisar } = useToast();

    const playlists = useCarregar(() => listarPlaylistsPublicas(6), []);
    const generos = useCarregar(listarGeneros, []);
    const lancamentos = useCarregar(() => listarMusicas({ ordenar: "recentes", tamanhoPagina: 12 }), []);
    const albuns = useCarregar(() => listarAlbuns({ limite: 6 }), []);
    const artistas = useCarregar(() => listarArtistas(), []);

    useEffect(() => {
        const timer = window.setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 7000);
        return () => window.clearInterval(timer);
    }, []);

    useEffect(() => {
        if (hash) document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
    }, [hash]);

    async function tocarPlaylist(id: number) {
        try {
            const detalhe = await buscarPlaylist(id);
            tocarLista(detalhe.musicas.map((i) => i.musica));
        } catch (erro) {
            avisar(mensagemErro(erro), "erro");
        }
    }

    const musicas = lancamentos.dados?.items ?? [];

    return (
        <AppShell>
            <form className="searchbar" role="search" onSubmit={(e) => { e.preventDefault(); navigate(`/explorar?busca=${encodeURIComponent(busca)}`); }}>
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
                <input placeholder="Buscar músicas, artistas, álbuns..." aria-label="Buscar" value={busca} onChange={(e) => setBusca(e.target.value)} />
            </form>

            <section className="hero-banner" aria-roledescription="carrossel">
                <button type="button" className="hero-arrow left" aria-label="Anterior" onClick={() => setSlide((slide + SLIDES.length - 1) % SLIDES.length)}>
                    <i className="fa-solid fa-chevron-left" />
                </button>
                <div className="hero-copy">
                    <span className="trending"><i className="fa-solid fa-fire" /> Em alta</span>
                    <h1>{SLIDES[slide].titulo} <em>Sound</em></h1>
                    <p>{SLIDES[slide].texto}</p>
                    <Link to="/explorar" className="red-cta"><i className="fa-solid fa-play" /> Explorar agora</Link>
                </div>
                <img className="hero-fone" src="/sound/headphones.png" alt="" />
                <button type="button" className="hero-arrow right" aria-label="Próximo" onClick={() => setSlide((slide + 1) % SLIDES.length)}>
                    <i className="fa-solid fa-chevron-right" />
                </button>
                <div className="hero-dots">
                    {SLIDES.map((_, n) => (
                        <button key={n} type="button" aria-label={`Slide ${n + 1}`} className={slide === n ? "selected" : ""} onClick={() => setSlide(n)} />
                    ))}
                </div>
            </section>

            {lancamentos.erro && <div className="aviso-api"><i className="fa-solid fa-plug-circle-xmark" /> {lancamentos.erro}</div>}

            <section className="content-section">
                <div className="section-heading">
                    <h2>Playlists em destaque</h2>
                    <Link to="/explorar?aba=playlists">Ver mais <i className="fa-solid fa-arrow-right" /></Link>
                </div>
                {playlists.carregando ? <Carregando /> : (playlists.dados?.length ?? 0) === 0
                    ? <p className="muted">Ainda não há playlists públicas. Crie uma e marque como pública!</p>
                    : <div className="playlist-grid">{playlists.dados!.map((p) => <PlaylistTile key={p.idPlaylist} playlist={p} aoTocar={() => void tocarPlaylist(p.idPlaylist)} />)}</div>}
            </section>

            <section className="content-section">
                <div className="section-heading">
                    <h2>Gêneros populares</h2>
                    <Link to="/explorar">Ver mais <i className="fa-solid fa-arrow-right" /></Link>
                </div>
                <div className="genre-grid">
                    {(generos.dados ?? []).slice(0, 6).map((g) => {
                        const visual = VISUAL_GENERO[g.nome] ?? { icone: "fa-music" };
                        const fundo = visual.foto
                            ? `linear-gradient(90deg,#080808b8,transparent),url(https://images.unsplash.com/${visual.foto}?w=500)`
                            : "linear-gradient(120deg,#5c0a1a,#140a0d)";
                        return (
                            <Link to={`/explorar?genero=${g.idGenero}`} className="genre-tile" key={g.idGenero} style={{ backgroundImage: fundo }}>
                                <i className={`fa-solid ${visual.icone}`} aria-hidden="true" /><b>{g.nome}</b>
                            </Link>
                        );
                    })}
                </div>
            </section>

            <section className="content-section">
                <div className="section-heading">
                    <h2>{usuario ? `Lançamentos para você, ${usuario.nome.split(" ")[0]}` : "Lançamentos"}</h2>
                    <Link to="/explorar">Ver tudo <i className="fa-solid fa-arrow-right" /></Link>
                </div>
                {lancamentos.carregando ? <Carregando /> : (
                    <div className="music-grid">{musicas.map((m) => <TrackCard key={m.idMusica} musica={m} lista={musicas} />)}</div>
                )}
            </section>

            {(albuns.dados?.length ?? 0) > 0 && (
                <section className="content-section">
                    <div className="section-heading">
                        <h2>Álbuns</h2>
                        <Link to="/explorar?aba=albuns">Ver mais <i className="fa-solid fa-arrow-right" /></Link>
                    </div>
                    <div className="music-grid">{albuns.dados!.map((a) => <AlbumCard key={`${a.artista.idArtista}-${a.nome}`} album={a} />)}</div>
                </section>
            )}

            {(artistas.dados?.length ?? 0) > 0 && (
                <section className="content-section">
                    <div className="section-heading">
                        <h2>Artistas</h2>
                        <Link to="/explorar?aba=artistas">Ver mais <i className="fa-solid fa-arrow-right" /></Link>
                    </div>
                    <div className="music-grid">{artistas.dados!.slice(0, 6).map((a) => <ArtistaCard key={a.idArtista} artista={a} />)}</div>
                </section>
            )}

            <footer className="rodape">
                <div id="sobre">
                    <h3>Sobre o Sound</h3>
                    <p>O Sound é um catálogo de música para explorar artistas, álbuns e gêneros. Visitantes navegam à vontade; com uma conta grátis você ouve, curte, salva e cria playlists.</p>
                </div>
                <div id="contato">
                    <h3>Contato</h3>
                    <p>Dúvidas ou sugestões? Fale com a equipe do Sound pelo e-mail <a href="mailto:contato@sound.com">contato@sound.com</a>.</p>
                </div>
                <div id="download">
                    <h3>App do Sound</h3>
                    <p>O aplicativo para celular está a caminho. Enquanto isso, o site funciona no navegador do seu celular.</p>
                </div>
            </footer>
        </AppShell>
    );
}
