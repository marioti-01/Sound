import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { useAuth } from "../context/AuthContext";
import { Vazio } from "./Carregando";

/**
 * Página pessoal (biblioteca, curtidas, histórico, perfil).
 * Visitante: o painel de login abre sozinho; depois de entrar, a página aparece.
 * Se ele fechar o painel, vê só o convite para entrar.
 */
export function SomenteLogado({ children, recurso }: { children: ReactNode; recurso: string }) {
    const { usuario, exigirLogin } = useAuth();
    const jaPediu = useRef(false);

    useEffect(() => {
        if (!usuario && !jaPediu.current) {
            jaPediu.current = true;
            exigirLogin(() => undefined);
        }
    }, [usuario, exigirLogin]);

    if (usuario) return <>{children}</>;

    return (
        <Vazio icone="fa-lock" titulo={`Entre para ver ${recurso}`} texto="Crie uma conta grátis ou entre para usar os recursos pessoais do Sound.">
            <div className="empty-actions">
                <button type="button" className="red-cta" onClick={() => exigirLogin(() => undefined)}>Entrar</button>
                <button type="button" className="ghost-btn" onClick={() => exigirLogin(() => undefined, "cadastrar")}>Criar conta</button>
            </div>
        </Vazio>
    );
}

export function SomenteAdmin({ children }: { children: ReactNode }) {
    const { ehAdmin } = useAuth();
    return (
        <SomenteLogado recurso="esta página">
            {ehAdmin ? children : <Vazio icone="fa-shield-halved" titulo="Área do administrador" texto="Só administradores podem acessar esta página." />}
        </SomenteLogado>
    );
}
