import type { RespostaLogin, Usuario } from "../types";

// A sessão fica no sessionStorage: some quando a aba do navegador é fechada.

export function salvarSessao(dados: RespostaLogin) {
    sessionStorage.setItem("token", dados.token);
    sessionStorage.setItem("usuario", JSON.stringify(dados.usuario));
    sessionStorage.setItem("expiracaoUtc", dados.expiracaoUtc);
}

export function atualizarUsuarioDaSessao(usuario: Usuario) {
    sessionStorage.setItem("usuario", JSON.stringify(usuario));
}

export function obterToken() {
    return sessionStorage.getItem("token");
}

export function obterUsuario(): Usuario | null {
    const usuario = sessionStorage.getItem("usuario");
    return usuario ? (JSON.parse(usuario) as Usuario) : null;
}

export function encerrarSessao() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("usuario");
    sessionStorage.removeItem("expiracaoUtc");
}

/** true se existe token e ele ainda não expirou. */
export function sessaoValida() {
    const token = obterToken();
    const expiracaoUtc = sessionStorage.getItem("expiracaoUtc");
    if (!token || !expiracaoUtc) return false;
    return new Date(expiracaoUtc).getTime() > Date.now();
}
