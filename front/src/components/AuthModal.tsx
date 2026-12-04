import { useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import AuthPanel from "./AuthPanel";
import Logo from "./Logo";

/**
 * Painel de login que abre sozinho quando um visitante tenta usar um recurso restrito.
 * Fechar sem entrar descarta a ação pedida.
 */
export default function AuthModal() {
    const { painelAberto, fecharPainel } = useAuth();
    const painel = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!painelAberto) return;
        const aoTeclar = (e: KeyboardEvent) => { if (e.key === "Escape") fecharPainel(); };
        document.addEventListener("keydown", aoTeclar);
        const anterior = document.activeElement as HTMLElement | null;
        window.setTimeout(() => painel.current?.querySelector<HTMLInputElement>("input")?.focus(), 50);
        return () => {
            document.removeEventListener("keydown", aoTeclar);
            anterior?.focus?.();
        };
    }, [painelAberto, fecharPainel]);

    if (!painelAberto) return null;

    return (
        <div className="auth-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) fecharPainel(); }}>
            <div className="auth-drawer" role="dialog" aria-modal="true" aria-labelledby="titulo-auth" ref={painel}>
                <div className="auth-drawer-top">
                    <Logo />
                    <button type="button" className="icon-btn" aria-label="Fechar" onClick={fecharPainel}>
                        <i className="fa-solid fa-xmark" />
                    </button>
                </div>
                <p className="auth-aviso"><i className="fa-solid fa-lock" /> Entre para ouvir, curtir e montar suas playlists. Depois de entrar, continuamos de onde você parou.</p>
                <AuthPanel />
            </div>
        </div>
    );
}
