import { useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthPanel from "../components/AuthPanel";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";

/** Página de login/cadastro (design da tela de entrada). */
export default function Entrar() {
    const { usuario, trocarModo } = useAuth();
    const navigate = useNavigate();
    const [params] = useSearchParams();

    useEffect(() => {
        trocarModo(params.get("modo") === "cadastrar" ? "cadastrar" : "entrar");
    }, [params, trocarModo]);

    useEffect(() => {
        if (usuario) navigate("/home", { replace: true });
    }, [usuario, navigate]);

    return (
        <div className="login-page">
            <section className="login-panel">
                <Logo />
                <AuthPanel aoConcluir={() => navigate("/home", { replace: true })} />
                <Link to="/home" className="login-voltar"><i className="fa-solid fa-arrow-left" /> Continuar sem entrar</Link>
            </section>
            <div className="login-art">
                <div className="headphone-scene">
                    <img src="/sound/headphones.png" alt="Fone de ouvido Sound" />
                </div>
            </div>
        </div>
    );
}
