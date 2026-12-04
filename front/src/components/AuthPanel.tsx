import { useState } from "react";
import { mensagemErro } from "../api/api";
import { useAuth } from "../context/AuthContext";

/** Formulário de entrar / criar conta. Usado no painel lateral e na página /entrar. */
export default function AuthPanel({ aoConcluir }: { aoConcluir?: () => void }) {
    const { modoPainel, trocarModo, entrar, cadastrar } = useAuth();
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [confirmar, setConfirmar] = useState("");
    const [erro, setErro] = useState("");
    const [enviando, setEnviando] = useState(false);

    const cadastro = modoPainel === "cadastrar";

    async function enviar(e: React.FormEvent) {
        e.preventDefault();
        setErro("");

        if (!email.trim() || !senha) return setErro("Preencha o e-mail e a senha.");
        if (cadastro) {
            if (!nome.trim()) return setErro("Informe o seu nome.");
            if (senha.length < 8) return setErro("A senha deve ter pelo menos 8 caracteres.");
            if (senha !== confirmar) return setErro("As senhas não são iguais.");
        }

        setEnviando(true);
        try {
            if (cadastro) await cadastrar(nome, email, senha);
            else await entrar(email, senha);
            aoConcluir?.();
        } catch (falha) {
            setErro(mensagemErro(falha, cadastro ? "Não foi possível criar a conta." : "E-mail ou senha inválidos."));
        } finally {
            setEnviando(false);
        }
    }

    function mudar(modo: "entrar" | "cadastrar") {
        setErro("");
        trocarModo(modo);
    }

    return (
        <div className="login-form-wrap">
            <h1 id="titulo-auth">{cadastro ? "Crie sua conta" : "Entre na sua conta"}</h1>
            <form onSubmit={enviar} noValidate>
                {cadastro && (
                    <>
                        <label htmlFor="auth-nome">Nome</label>
                        <input id="auth-nome" value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" maxLength={100} />
                    </>
                )}
                <label htmlFor="auth-email">Email</label>
                <input id="auth-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={50} />
                <label htmlFor="auth-senha">Senha</label>
                <input id="auth-senha" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete={cadastro ? "new-password" : "current-password"} maxLength={72} />
                {cadastro && (
                    <>
                        <label htmlFor="auth-confirmar">Confirmar senha</label>
                        <input id="auth-confirmar" type="password" value={confirmar} onChange={(e) => setConfirmar(e.target.value)} autoComplete="new-password" maxLength={72} />
                    </>
                )}
                {erro && <p className="login-error" role="alert"><i className="fa-solid fa-circle-exclamation" /> {erro}</p>}
                <button className="login-submit" disabled={enviando}>
                    {enviando ? "AGUARDE..." : cadastro ? "CRIAR CONTA" : "ENTRAR"}
                </button>
            </form>
            {cadastro
                ? <p className="auth-troca">Já tem conta? <button type="button" className="create-account" onClick={() => mudar("entrar")}>Entrar</button></p>
                : <p className="auth-troca">Ainda não tem conta? <button type="button" className="create-account" onClick={() => mudar("cadastrar")}>Criar conta</button></p>}
        </div>
    );
}
