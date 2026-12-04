import { useState } from "react";
import { mensagemErro } from "../../api/api";
import { cadastrarArtista, cadastrarGenero, editarArtista, editarGenero } from "../../api/admin";
import { listarArtistas, listarGeneros } from "../../api/catalogo";
import AppShell from "../../components/AppShell";
import { Carregando, TituloPagina } from "../../components/Carregando";
import { SomenteAdmin } from "../../components/Protecao";
import { useToast } from "../../context/ToastContext";
import { useCarregar } from "../../utils/useCarregar";

interface Item { id: number; nome: string }

function ListaEditavel({ titulo, rotulo, itens, carregando, adicionar, editar }: {
    titulo: string;
    rotulo: string;
    itens: Item[];
    carregando: boolean;
    adicionar: (nome: string) => Promise<void>;
    editar: (id: number, nome: string) => Promise<void>;
}) {
    const { avisar } = useToast();
    const [novo, setNovo] = useState("");
    const [editandoId, setEditandoId] = useState<number | null>(null);
    const [nomeEditado, setNomeEditado] = useState("");
    const [erro, setErro] = useState("");

    async function enviarNovo(e: React.FormEvent) {
        e.preventDefault();
        if (!novo.trim()) return;
        setErro("");
        try {
            await adicionar(novo.trim());
            avisar(`“${novo.trim()}” cadastrado.`, "sucesso");
            setNovo("");
        } catch (falha) {
            setErro(mensagemErro(falha));
        }
    }

    async function salvarEdicao(id: number) {
        if (!nomeEditado.trim()) return;
        setErro("");
        try {
            await editar(id, nomeEditado.trim());
            avisar("Nome atualizado.", "sucesso");
            setEditandoId(null);
        } catch (falha) {
            setErro(mensagemErro(falha));
        }
    }

    return (
        <section className="painel-admin">
            <h2>{titulo} <span className="muted">({itens.length})</span></h2>
            <form className="linha-adicionar" onSubmit={enviarNovo}>
                <label htmlFor={`novo-${titulo}`} className="sr-only">{rotulo}</label>
                <input id={`novo-${titulo}`} placeholder={rotulo} value={novo} onChange={(e) => setNovo(e.target.value)} maxLength={100} />
                <button className="red-cta pequeno"><i className="fa-solid fa-plus" /> Adicionar</button>
            </form>
            {erro && <p className="login-error" role="alert"><i className="fa-solid fa-circle-exclamation" /> {erro}</p>}
            {carregando ? <Carregando /> : (
                <ul className="lista-editavel">
                    {itens.map((item) => (
                        <li key={item.id}>
                            {editandoId === item.id ? (
                                <form onSubmit={(e) => { e.preventDefault(); void salvarEdicao(item.id); }}>
                                    <label htmlFor={`ed-${titulo}-${item.id}`} className="sr-only">Novo nome</label>
                                    <input id={`ed-${titulo}-${item.id}`} value={nomeEditado} onChange={(e) => setNomeEditado(e.target.value)} autoFocus maxLength={100} />
                                    <button className="red-cta pequeno">Salvar</button>
                                    <button type="button" className="ghost-btn pequeno" onClick={() => setEditandoId(null)}>Cancelar</button>
                                </form>
                            ) : (
                                <>
                                    <span>{item.nome}</span>
                                    <button type="button" className="icon-btn" aria-label={`Editar ${item.nome}`} onClick={() => { setEditandoId(item.id); setNomeEditado(item.nome); setErro(""); }}>
                                        <i className="fa-solid fa-pen" />
                                    </button>
                                </>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

function Conteudo() {
    const artistas = useCarregar(() => listarArtistas(), []);
    const generos = useCarregar(listarGeneros, []);

    return (
        <>
            <TituloPagina eyebrow="ADMINISTRAÇÃO" titulo="Artistas e gêneros" texto="Cadastre e corrija nomes. Os nomes não podem se repetir." />
            <div className="admin-colunas">
                <ListaEditavel
                    titulo="Artistas"
                    rotulo="Novo artista"
                    itens={(artistas.dados ?? []).map((a) => ({ id: a.idArtista, nome: a.nome }))}
                    carregando={artistas.carregando}
                    adicionar={async (nome) => { await cadastrarArtista(nome); artistas.recarregar(); }}
                    editar={async (id, nome) => { await editarArtista(id, nome); artistas.recarregar(); }}
                />
                <ListaEditavel
                    titulo="Gêneros"
                    rotulo="Novo gênero"
                    itens={(generos.dados ?? []).map((g) => ({ id: g.idGenero, nome: g.nome }))}
                    carregando={generos.carregando}
                    adicionar={async (nome) => { await cadastrarGenero(nome); generos.recarregar(); }}
                    editar={async (id, nome) => { await editarGenero(id, nome); generos.recarregar(); }}
                />
            </div>
        </>
    );
}

export default function AdminCatalogo() {
    return <AppShell><SomenteAdmin><Conteudo /></SomenteAdmin></AppShell>;
}
