import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { criarConta, fazerLogin, sairDaApi } from "../api/autenticacao";
import { atualizarUsuarioDaSessao, encerrarSessao, obterUsuario, salvarSessao, sessaoValida } from "../services/sessaoService";
import type { Usuario } from "../types";
import { useToast } from "./ToastContext";

type Acao = () => unknown;

interface AuthCtx {
    usuario: Usuario | null;
    ehAdmin: boolean;
    painelAberto: boolean;
    modoPainel: "entrar" | "cadastrar";
    /**
     * Executa a ação se o usuário estiver logado. Se não estiver, guarda a ação,
     * abre o painel de login e executa a ação sozinha logo depois que ele entrar.
     * Fechar o painel sem entrar descarta a ação.
     */
    exigirLogin: (acao: Acao, modo?: "entrar" | "cadastrar") => void;
    abrirPainel: (modo?: "entrar" | "cadastrar") => void;
    fecharPainel: () => void;
    trocarModo: (modo: "entrar" | "cadastrar") => void;
    entrar: (email: string, senha: string) => Promise<void>;
    cadastrar: (nome: string, email: string, senha: string) => Promise<void>;
    sair: () => Promise<void>;
    atualizarUsuario: (usuario: Usuario) => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const { avisar } = useToast();
    const [usuario, setUsuario] = useState<Usuario | null>(() => (sessaoValida() ? obterUsuario() : null));
    const [painelAberto, setPainelAberto] = useState(false);
    const [modoPainel, setModoPainel] = useState<"entrar" | "cadastrar">("entrar");
    const acaoPendente = useRef<Acao | null>(null);

    // A API respondeu 401 com token: a sessão acabou.
    useEffect(() => {
        function aoExpirar() {
            setUsuario(null);
            avisar("Sua sessão expirou. Entre de novo para continuar.", "info");
        }
        window.addEventListener("sessaoExpirada", aoExpirar);
        return () => window.removeEventListener("sessaoExpirada", aoExpirar);
    }, [avisar]);

    // Confere a validade do token de tempos em tempos.
    useEffect(() => {
        const timer = window.setInterval(() => {
            if (usuario && !sessaoValida()) {
                encerrarSessao();
                setUsuario(null);
            }
        }, 30_000);
        return () => window.clearInterval(timer);
    }, [usuario]);

    const exigirLogin = useCallback((acao: Acao, modo: "entrar" | "cadastrar" = "entrar") => {
        if (sessaoValida()) {
            acao();
            return;
        }
        acaoPendente.current = acao;
        setModoPainel(modo);
        setPainelAberto(true);
    }, []);

    const abrirPainel = useCallback((modo: "entrar" | "cadastrar" = "entrar") => {
        acaoPendente.current = null;
        setModoPainel(modo);
        setPainelAberto(true);
    }, []);

    const fecharPainel = useCallback(() => {
        acaoPendente.current = null; // fechou sem entrar: nenhuma ação restrita é executada
        setPainelAberto(false);
    }, []);

    const concluirLogin = useCallback((dados: Awaited<ReturnType<typeof fazerLogin>>) => {
        salvarSessao(dados);
        setUsuario(dados.usuario);
        setPainelAberto(false);

        const acao = acaoPendente.current;
        acaoPendente.current = null;
        // Espera o React aplicar o novo usuário antes de executar o que foi pedido.
        if (acao) window.setTimeout(() => acao(), 0);
    }, []);

    const entrar = useCallback(async (email: string, senha: string) => {
        const dados = await fazerLogin(email.trim(), senha);
        concluirLogin(dados);
        avisar(`Bem-vindo de volta, ${dados.usuario.nome.split(" ")[0]}!`, "sucesso");
    }, [avisar, concluirLogin]);

    const cadastrar = useCallback(async (nome: string, email: string, senha: string) => {
        await criarConta(nome.trim(), email.trim(), senha);
        const dados = await fazerLogin(email.trim(), senha);
        concluirLogin(dados);
        avisar("Conta criada! Aproveite o Sound.", "sucesso");
    }, [avisar, concluirLogin]);

    const sair = useCallback(async () => {
        try {
            if (sessaoValida()) await sairDaApi();
        } catch {
            // Mesmo se a API não responder, a sessão local é encerrada.
        }
        encerrarSessao();
        setUsuario(null);
        avisar("Você saiu da sua conta.", "info");
    }, [avisar]);

    const atualizarUsuario = useCallback((novo: Usuario) => {
        atualizarUsuarioDaSessao(novo);
        setUsuario(novo);
    }, []);

    const valor = useMemo<AuthCtx>(() => ({
        usuario,
        ehAdmin: usuario?.tipoUsuario === "Admin",
        painelAberto,
        modoPainel,
        exigirLogin,
        abrirPainel,
        fecharPainel,
        trocarModo: setModoPainel,
        entrar,
        cadastrar,
        sair,
        atualizarUsuario
    }), [usuario, painelAberto, modoPainel, exigirLogin, abrirPainel, fecharPainel, entrar, cadastrar, sair, atualizarUsuario]);

    return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const valor = useContext(Ctx);
    if (!valor) throw new Error("AuthProvider ausente");
    return valor;
}
