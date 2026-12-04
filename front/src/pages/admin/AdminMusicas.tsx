import { useEffect, useState } from "react";
import { mensagemErro } from "../../api/api";
import { excluirMusica } from "../../api/admin";
import { listarArtistas, listarGeneros, listarMusicas } from "../../api/catalogo";
import AppShell from "../../components/AppShell";
import Capa from "../../components/Capa";
import { Carregando, TituloPagina, Vazio } from "../../components/Carregando";
import { SomenteAdmin } from "../../components/Protecao";
import { useToast } from "../../context/ToastContext";
import type { Musica } from "../../types";
import { duracao, plural } from "../../utils/formatar";
import { useCarregar } from "../../utils/useCarregar";
import MusicaForm from "./MusicaForm";

function Conteudo() {
    const { avisar } = useToast();
    const [busca, setBusca] = useState("");
    const [termo, setTermo] = useState("");
    const [pagina, setPagina] = useState(1);
    const [editando, setEditando] = useState<Musica | "nova" | null>(null);
    const [excluindo, setExcluindo] = useState<Musica | null>(null);

    useEffect(() => {
        const timer = window.setTimeout(() => { setTermo(busca); setPagina(1); }, 300);
        return () => window.clearTimeout(timer);
    }, [busca]);

    const musicas = useCarregar(() => listarMusicas({ busca: termo, pagina, tamanhoPagina: 15, ordenar: "recentes" }), [termo, pagina]);
    const artistas = useCarregar(() => listarArtistas(), []);
    const generos = useCarregar(listarGeneros, []);
    const totalPaginas = Math.max(1, Math.ceil((musicas.dados?.total ?? 0) / 15));

    async function excluir(m: Musica) {
        try {
            await excluirMusica(m.idMusica);
            avisar(`“${m.titulo}” foi excluída.`, "sucesso");
            setExcluindo(null);
            musicas.recarregar();
        } catch (erro) {
            avisar(mensagemErro(erro), "erro");
        }
    }

    return (
        <>
            <TituloPagina eyebrow="ADMINISTRAÇÃO" titulo="Músicas" texto="Cadastre músicas com capa e áudio, edite e exclua.">
                <button type="button" className="red-cta" onClick={() => setEditando("nova")}><i className="fa-solid fa-plus" /> Nova música</button>
            </TituloPagina>

            <div className="searchbar wide" role="search">
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
                <input placeholder="Buscar por título ou artista" aria-label="Buscar músicas" value={busca} onChange={(e) => setBusca(e.target.value)} />
            </div>

            {excluindo && (
                <div className="confirmacao" role="alertdialog" aria-label="Confirmar exclusão">
                    <i className="fa-solid fa-trash" />
                    <div><b>Excluir “{excluindo.titulo}”?</b><span>Ela também sai de todas as playlists, filas, curtidas e históricos.</span></div>
                    <button type="button" className="ghost-btn" onClick={() => setExcluindo(null)}>Cancelar</button>
                    <button type="button" className="red-cta" onClick={() => void excluir(excluindo)}>Excluir música</button>
                </div>
            )}

            {musicas.carregando && !musicas.dados ? <Carregando /> : musicas.erro ? <Vazio icone="fa-plug-circle-xmark" titulo="Não deu para carregar" texto={musicas.erro} /> : (
                <>
                    <div className="tabela-wrap">
                        <table className="tabela">
                            <thead>
                                <tr><th>Música</th><th>Álbum</th><th>Gêneros</th><th>Lançamento</th><th>Duração</th><th>Áudio</th><th><span className="sr-only">Ações</span></th></tr>
                            </thead>
                            <tbody>
                                {(musicas.dados?.items ?? []).map((m) => (
                                    <tr key={m.idMusica}>
                                        <td><div className="celula-musica"><Capa src={m.imagemCapa} semente={m.idMusica} /><div><b>{m.titulo}</b><small>{m.artista.nome}</small></div></div></td>
                                        <td>{m.album ?? "—"}</td>
                                        <td>{m.generos.map((g) => g.nome).join(", ")}</td>
                                        <td>{new Date(`${m.dataLancamento}T00:00:00`).toLocaleDateString("pt-BR")}</td>
                                        <td>{duracao(m.duracao)}</td>
                                        <td>{m.possuiAudio ? <span className="badge ok"><i className="fa-solid fa-check" /> Sim</span> : <span className="badge">Não</span>}</td>
                                        <td>
                                            <div className="acoes">
                                                <button type="button" className="icon-btn" aria-label={`Editar ${m.titulo}`} onClick={() => setEditando(m)}><i className="fa-solid fa-pen" /></button>
                                                <button type="button" className="icon-btn danger" aria-label={`Excluir ${m.titulo}`} onClick={() => setExcluindo(m)}><i className="fa-solid fa-trash" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="paginacao">
                        <span className="muted">{plural(musicas.dados?.total ?? 0, "música", "músicas")}</span>
                        <div>
                            <button type="button" className="icon-btn" aria-label="Página anterior" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}><i className="fa-solid fa-chevron-left" /></button>
                            <span>{pagina} de {totalPaginas}</span>
                            <button type="button" className="icon-btn" aria-label="Próxima página" disabled={pagina >= totalPaginas} onClick={() => setPagina(pagina + 1)}><i className="fa-solid fa-chevron-right" /></button>
                        </div>
                    </div>
                </>
            )}

            {editando && (
                <MusicaForm
                    musica={editando === "nova" ? undefined : editando}
                    artistas={artistas.dados ?? []}
                    generos={generos.dados ?? []}
                    aoFechar={() => setEditando(null)}
                    aoSalvar={() => { avisar(editando === "nova" ? "Música cadastrada." : "Música atualizada.", "sucesso"); musicas.recarregar(); }}
                />
            )}
        </>
    );
}

export default function AdminMusicas() {
    return <AppShell><SomenteAdmin><Conteudo /></SomenteAdmin></AppShell>;
}
