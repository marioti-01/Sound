import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useColecao } from "../context/ColecaoContext";
import { usePlayer } from "../context/PlayerContext";
import type { Musica } from "../types";
import PlaylistModal from "./PlaylistModal";

/** Botão "..." de cada música: fila, playlist, biblioteca, artista e álbum. */
export default function MenuMusica({ musica, extra }: { musica: Musica; extra?: { texto: string; icone: string; acao: () => void } }) {
    const { exigirLogin } = useAuth();
    const { salvas, alternarSalva, minhasPlaylists, adicionarNaPlaylist } = useColecao();
    const { adicionarAFila } = usePlayer();
    const [aberto, setAberto] = useState(false);
    const [verPlaylists, setVerPlaylists] = useState(false);
    const [paraCima, setParaCima] = useState(false);
    const [criando, setCriando] = useState(false);
    const caixa = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!aberto) return;
        const fechar = (e: MouseEvent) => { if (!caixa.current?.contains(e.target as Node)) setAberto(false); };
        const teclar = (e: KeyboardEvent) => { if (e.key === "Escape") setAberto(false); };
        document.addEventListener("mousedown", fechar);
        document.addEventListener("keydown", teclar);
        return () => {
            document.removeEventListener("mousedown", fechar);
            document.removeEventListener("keydown", teclar);
        };
    }, [aberto]);

    function abrir() {
        const rect = caixa.current?.getBoundingClientRect();
        setParaCima(Boolean(rect && rect.bottom > window.innerHeight - 340));
        setVerPlaylists(false);
        setAberto((a) => !a);
    }

    const salva = salvas.has(musica.idMusica);
    const executar = (acao: () => void) => { setAberto(false); acao(); };

    return (
        <div className="menu-musica" ref={caixa}>
            <button type="button" className="plain" aria-label={`Mais opções para ${musica.titulo}`} aria-expanded={aberto} onClick={abrir}>
                <i className="fa-solid fa-ellipsis" />
            </button>
            {aberto && (
                <div className={`popover ${paraCima ? "para-cima" : ""}`} role="menu">
                    {!verPlaylists ? (
                        <>
                            <button role="menuitem" onClick={() => executar(() => adicionarAFila(musica))}><i className="fa-solid fa-list-ul" /> Adicionar à fila</button>
                            <button role="menuitem" onClick={() => exigirLogin(() => { setAberto(true); setVerPlaylists(true); })}>
                                <i className="fa-solid fa-plus" /> Adicionar à playlist <i className="fa-solid fa-chevron-right seta" />
                            </button>
                            <button role="menuitem" onClick={() => executar(() => alternarSalva(musica))}>
                                <i className={`fa-${salva ? "solid" : "regular"} fa-bookmark`} /> {salva ? "Remover da biblioteca" : "Salvar na biblioteca"}
                            </button>
                            {extra && <button role="menuitem" onClick={() => executar(extra.acao)}><i className={`fa-solid ${extra.icone}`} /> {extra.texto}</button>}
                            <div className="popover-sep" />
                            <Link role="menuitem" to={`/artista/${musica.artista.idArtista}`} onClick={() => setAberto(false)}><i className="fa-solid fa-microphone" /> Ir para o artista</Link>
                            {musica.album && (
                                <Link role="menuitem" to={`/album/${musica.artista.idArtista}/${encodeURIComponent(musica.album)}`} onClick={() => setAberto(false)}>
                                    <i className="fa-solid fa-compact-disc" /> Ir para o álbum
                                </Link>
                            )}
                        </>
                    ) : (
                        <>
                            <button role="menuitem" className="popover-voltar" onClick={() => setVerPlaylists(false)}><i className="fa-solid fa-chevron-left" /> Adicionar à playlist</button>
                            <button role="menuitem" className="popover-destaque" onClick={() => { setAberto(false); setCriando(true); }}><i className="fa-solid fa-plus" /> Nova playlist</button>
                            <div className="popover-sep" />
                            {minhasPlaylists.length === 0 && <p className="popover-vazio">Você ainda não tem playlists.</p>}
                            <div className="popover-lista">
                                {minhasPlaylists.map((p) => (
                                    <button role="menuitem" key={p.idPlaylist} onClick={() => executar(() => void adicionarNaPlaylist(p.idPlaylist, musica))}>
                                        <i className="fa-solid fa-music" /> <span>{p.nome}</span>
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            )}
            {criando && <PlaylistModal musicaInicial={musica} aoFechar={() => setCriando(false)} />}
        </div>
    );
}
