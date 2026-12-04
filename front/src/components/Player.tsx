import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useColecao } from "../context/ColecaoContext";
import { usePlayer } from "../context/PlayerContext";
import { duracao } from "../utils/formatar";
import Capa from "./Capa";

export default function Player() {
    const { usuario, exigirLogin } = useAuth();
    const { curtidas, alternarCurtida } = useColecao();
    const p = usePlayer();
    const atual = p.atual;
    const total = p.duracaoAudio || atual?.duracao || 0;
    const progresso = total ? Math.min(100, (p.tempo / total) * 100) : 0;
    const volumeEfetivo = p.mudo ? 0 : p.volume;

    return (
        <footer className="player" aria-label="Player de música">
            <div className="now-playing">
                {atual ? (
                    <>
                        <Capa src={atual.imagemCapa} semente={atual.idMusica} className="np-capa" />
                        <div>
                            <b>{atual.titulo}</b>
                            <Link to={`/artista/${atual.artista.idArtista}`}><span>{atual.artista.nome}</span></Link>
                        </div>
                        <button
                            type="button"
                            className={`plain ${curtidas.has(atual.idMusica) ? "is-liked" : ""}`}
                            aria-label={curtidas.has(atual.idMusica) ? "Descurtir" : "Curtir"}
                            onClick={() => alternarCurtida(atual)}
                        >
                            <i className={`fa-${curtidas.has(atual.idMusica) ? "solid" : "regular"} fa-heart`} />
                        </button>
                    </>
                ) : (
                    <>
                        <div className="np-capa capa capa-vazia"><i className="fa-solid fa-music" /></div>
                        <div>
                            <b>{usuario ? "Nada tocando" : "Entre para ouvir"}</b>
                            <span>{usuario ? "Escolha uma música para começar" : "Visitantes podem navegar à vontade"}</span>
                        </div>
                    </>
                )}
            </div>

            <div className="player-controls">
                <div className="control-buttons">
                    <button type="button" className={`plain ${p.aleatorio ? "ligado" : ""}`} aria-label="Ordem aleatória" aria-pressed={p.aleatorio} onClick={p.alternarAleatorio}>
                        <i className="fa-solid fa-shuffle" />
                    </button>
                    <button type="button" className="plain" aria-label="Anterior" onClick={p.anterior} disabled={!atual}>
                        <i className="fa-solid fa-backward-step" />
                    </button>
                    <button
                        type="button"
                        className="play-button"
                        aria-label={p.tocando ? "Pausar" : "Tocar"}
                        onClick={() => (atual ? p.alternarPlay() : exigirLogin(() => undefined))}
                    >
                        <i className={`fa-solid ${p.carregando ? "fa-spinner fa-spin" : p.tocando ? "fa-pause" : "fa-play"}`} />
                    </button>
                    <button type="button" className="plain" aria-label="Próxima" onClick={p.proxima} disabled={!atual}>
                        <i className="fa-solid fa-forward-step" />
                    </button>
                    <button
                        type="button"
                        className={`plain repetir ${p.repetir !== "nao" ? "ligado" : ""}`}
                        aria-label={p.repetir === "uma" ? "Repetir esta música" : p.repetir === "todas" ? "Repetir a fila" : "Não repetir"}
                        onClick={p.alternarRepetir}
                    >
                        <i className="fa-solid fa-repeat" />
                        {p.repetir === "uma" && <small>1</small>}
                    </button>
                </div>
                <div className="progress">
                    <span>{duracao(p.tempo)}</span>
                    <input
                        type="range"
                        min={0}
                        max={Math.max(1, Math.floor(total))}
                        step={1}
                        value={Math.floor(p.tempo)}
                        onChange={(e) => p.irPara(Number(e.target.value))}
                        aria-label="Posição da música"
                        disabled={!atual}
                        style={{ "--pct": `${progresso}%` } as React.CSSProperties}
                    />
                    <span>{duracao(total)}</span>
                </div>
            </div>

            <div className="volume">
                <button type="button" className="plain" aria-label={p.mudo ? "Ativar som" : "Silenciar"} onClick={p.alternarMudo}>
                    <i className={`fa-solid ${volumeEfetivo === 0 ? "fa-volume-xmark" : volumeEfetivo < 0.5 ? "fa-volume-low" : "fa-volume-high"}`} />
                </button>
                <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(volumeEfetivo * 100)}
                    onChange={(e) => p.definirVolume(Number(e.target.value) / 100)}
                    aria-label="Volume"
                    style={{ "--pct": `${volumeEfetivo * 100}%` } as React.CSSProperties}
                />
                <button
                    type="button"
                    className={`plain ${p.filaAberta ? "ligado" : ""}`}
                    aria-label="Fila de reprodução"
                    aria-pressed={p.filaAberta}
                    onClick={() => exigirLogin(() => p.setFilaAberta(!p.filaAberta))}
                >
                    <i className="fa-solid fa-list-ul" />
                </button>
            </div>
        </footer>
    );
}
