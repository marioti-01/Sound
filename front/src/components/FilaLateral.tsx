import { usePlayer } from "../context/PlayerContext";
import { duracao, duracaoLonga } from "../utils/formatar";
import Capa from "./Capa";

/** Fila de reprodução na lateral direita: o catálogo continua visível. */
export default function FilaLateral() {
    const { fila, indice, atual, tocando, filaAberta, setFilaAberta, tocarDaFila, removerDaFila, limparProximas } = usePlayer();
    if (!filaAberta) return null;

    const proximas = fila.map((m, i) => ({ m, i })).filter(({ i }) => i > indice);
    const restante = proximas.reduce((soma, { m }) => soma + m.duracao, atual?.duracao ?? 0);

    return (
        <aside className="fila-lateral" aria-label="Fila de reprodução">
            <div className="fila-top">
                <div>
                    <h2>Fila de reprodução</h2>
                    <small>{fila.length ? `${proximas.length + (atual ? 1 : 0)} músicas · ${duracaoLonga(restante)}` : "Vazia"}</small>
                </div>
                <button type="button" className="icon-btn" aria-label="Fechar fila" onClick={() => setFilaAberta(false)}>
                    <i className="fa-solid fa-xmark" />
                </button>
            </div>

            {atual ? (
                <>
                    <p className="fila-rotulo">Tocando agora</p>
                    <div className="fila-item atual">
                        <Capa src={atual.imagemCapa} semente={atual.idMusica} />
                        <div><b>{atual.titulo}</b><small>{atual.artista.nome}</small></div>
                        <span className={`equalizador ${tocando ? "ativo" : ""}`} aria-hidden="true"><i /><i /><i /></span>
                    </div>

                    <p className="fila-rotulo">A seguir</p>
                    {proximas.length === 0 && <p className="fila-vazia">Nada na fila. Use “Adicionar à fila” no menu de uma música.</p>}
                    <ol className="fila-lista">
                        {proximas.map(({ m, i }, n) => (
                            <li key={`${m.idMusica}-${i}`} className="fila-item">
                                <span className="fila-pos">{n + 1}</span>
                                <button type="button" className="fila-tocar" onClick={() => tocarDaFila(i)} aria-label={`Tocar ${m.titulo}`}>
                                    <Capa src={m.imagemCapa} semente={m.idMusica} />
                                    <div><b>{m.titulo}</b><small>{m.artista.nome} · {duracao(m.duracao)}</small></div>
                                </button>
                                <button type="button" className="plain" aria-label={`Tirar ${m.titulo} da fila`} onClick={() => removerDaFila(i)}>
                                    <i className="fa-solid fa-xmark" />
                                </button>
                            </li>
                        ))}
                    </ol>
                    {proximas.length > 0 && (
                        <button type="button" className="ghost-btn danger fila-limpar" onClick={limparProximas}>
                            <i className="fa-solid fa-trash" /> Limpar próximas
                        </button>
                    )}
                </>
            ) : (
                <p className="fila-vazia">Toque uma música para montar a fila.</p>
            )}
        </aside>
    );
}
