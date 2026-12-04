import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { mensagemErro } from "../api/api";
import { atualizarPerfil, buscarPerfil } from "../api/autenticacao";
import AppShell from "../components/AppShell";
import { TituloPagina } from "../components/Carregando";
import { SomenteLogado } from "../components/Protecao";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

function Conteudo() {
    const { usuario, atualizarUsuario, sair } = useAuth();
    const { avisar } = useToast();
    const navigate = useNavigate();
    const [nome, setNome] = useState(usuario?.nome ?? "");
    const [email, setEmail] = useState(usuario?.email ?? "");
    const [senhaAtual, setSenhaAtual] = useState("");
    const [novaSenha, setNovaSenha] = useState("");
    const [confirmar, setConfirmar] = useState("");
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    if (!usuario) return null;
    const iniciais = usuario.nome.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();

    async function salvar(e: React.FormEvent) {
        e.preventDefault();
        setErro("");
        if (!nome.trim() || !email.trim()) return setErro("Preencha o nome e o e-mail.");
        if (novaSenha) {
            if (!senhaAtual) return setErro("Informe a senha atual para trocar a senha.");
            if (novaSenha.length < 8) return setErro("A nova senha deve ter pelo menos 8 caracteres.");
            if (novaSenha !== confirmar) return setErro("As senhas novas não são iguais.");
        }
        setSalvando(true);
        try {
            await atualizarPerfil({ nome: nome.trim(), email: email.trim(), senhaAtual: senhaAtual || undefined, novaSenha: novaSenha || undefined });
            atualizarUsuario(await buscarPerfil());
            setSenhaAtual(""); setNovaSenha(""); setConfirmar("");
            avisar("Perfil atualizado.", "sucesso");
        } catch (falha) {
            setErro(mensagemErro(falha));
        } finally {
            setSalvando(false);
        }
    }

    return (
        <>
            <TituloPagina eyebrow="SUA CONTA" titulo="Meu perfil" texto="Gerencie suas informações pessoais." />
            <section className="profile-card">
                <div className="profile-head">
                    <div className="profile-avatar">{iniciais}</div>
                    <div>
                        <h2>{usuario.nome}</h2>
                        <p>{usuario.tipoUsuario === "Admin" ? "Administrador" : "Conta Sound"}</p>
                    </div>
                </div>
                <form onSubmit={salvar} noValidate>
                    <h3>Dados pessoais</h3>
                    <label htmlFor="pf-nome">Nome</label>
                    <input id="pf-nome" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={100} />
                    <label htmlFor="pf-email">E-mail</label>
                    <input id="pf-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={50} />

                    <h3>Trocar senha <span className="opcional">(opcional)</span></h3>
                    <label htmlFor="pf-atual">Senha atual</label>
                    <input id="pf-atual" type="password" value={senhaAtual} onChange={(e) => setSenhaAtual(e.target.value)} autoComplete="current-password" />
                    <label htmlFor="pf-nova">Nova senha</label>
                    <input id="pf-nova" type="password" value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} autoComplete="new-password" maxLength={72} />
                    <label htmlFor="pf-conf">Confirmar nova senha</label>
                    <input id="pf-conf" type="password" value={confirmar} onChange={(e) => setConfirmar(e.target.value)} autoComplete="new-password" maxLength={72} />

                    {erro && <p className="login-error" role="alert"><i className="fa-solid fa-circle-exclamation" /> {erro}</p>}
                    <button className="red-cta" disabled={salvando}>{salvando ? "Salvando..." : "Salvar alterações"}</button>
                </form>
                <button type="button" className="logout-btn" onClick={async () => { await sair(); navigate("/home"); }}>
                    <i className="fa-solid fa-right-from-bracket" /> Sair da conta
                </button>
            </section>
        </>
    );
}

export default function Perfil() {
    return <AppShell><SomenteLogado recurso="seu perfil"><Conteudo /></SomenteLogado></AppShell>;
}
