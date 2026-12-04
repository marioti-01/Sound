import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usePlayer } from "../context/PlayerContext";
import { useToast } from "../context/ToastContext";
import FilaLateral from "./FilaLateral";
import Logo from "./Logo";
import MenuUsuario from "./MenuUsuario";
import Player from "./Player";

/** Links do visitante: no topo (computador) ou na barra de baixo (celular). */
function LinksVisitante() {
    return (
        <>
            <NavLink to="/home"><i className="fa-solid fa-house" /><span>Home</span></NavLink>
            <NavLink to="/explorar"><i className="fa-regular fa-compass" /><span>Explorar</span></NavLink>
            <Link to={{ pathname: "/home", hash: "#sobre" }}><i className="fa-solid fa-circle-info" /><span>Sobre</span></Link>
            <Link to={{ pathname: "/home", hash: "#contato" }}><i className="fa-regular fa-envelope" /><span>Contato</span></Link>
        </>
    );
}

/**
 * Layout das páginas.
 * Visitante: menu no topo (Home, Explorar, Sobre, Contato), "Baixar o app" e "Entrar"; sem menu lateral.
 * Logado: menu lateral com as páginas pessoais e o menu do usuário no topo.
 */
export default function AppShell({ children }: { children: ReactNode }) {
    const { usuario, ehAdmin } = useAuth();
    const { filaAberta } = usePlayer();
    const { avisar } = useToast();
    const logado = Boolean(usuario);

    return (
        <div className={`app-shell ${logado ? "logado" : "visitante"} ${filaAberta ? "com-fila" : ""}`}>
            <header className="topbar">
                <Logo />
                {!logado && (
                    <nav className="topo-links" aria-label="Navegação principal">
                        <LinksVisitante />
                    </nav>
                )}
                <div className="top-actions">
                    {logado ? <MenuUsuario /> : (
                        <>
                            <button type="button" className="outline-btn baixar-app" onClick={() => avisar("O app do Sound está chegando. Por enquanto, ouça pelo site!", "info")}>
                                <i className="fa-solid fa-download" /> Baixar o app
                            </button>
                            <span className="top-sep" aria-hidden="true" />
                            <Link className="outline-btn glow" to="/entrar"><i className="fa-regular fa-user" /> Entrar</Link>
                        </>
                    )}
                </div>
            </header>

            {logado ? (
                <aside className="sidebar" aria-label="Menu">
                    <NavLink to="/home"><i className="fa-solid fa-house" /><span>Início</span></NavLink>
                    <NavLink to="/explorar"><i className="fa-regular fa-compass" /><span>Explorar</span></NavLink>
                    <NavLink to="/biblioteca"><i className="fa-solid fa-music" /><span>Sua Biblioteca</span></NavLink>
                    <NavLink to="/curtidas"><i className="fa-regular fa-heart" /><span>Curtidas</span></NavLink>
                    <NavLink to="/historico"><i className="fa-regular fa-clock" /><span>Histórico</span></NavLink>
                    {ehAdmin && (
                        <div className="sidebar-admin">
                            <p>ADMINISTRAÇÃO</p>
                            <NavLink to="/admin/musicas"><i className="fa-solid fa-sliders" /><span>Músicas</span></NavLink>
                            <NavLink to="/admin/catalogo"><i className="fa-solid fa-tags" /><span>Artistas e gêneros</span></NavLink>
                        </div>
                    )}
                </aside>
            ) : (
                <nav className="sidebar barra-visitante" aria-label="Navegação">
                    <LinksVisitante />
                </nav>
            )}

            <main className="main-content">{children}</main>
            <FilaLateral />
            <Player />
        </div>
    );
}
