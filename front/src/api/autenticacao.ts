import type { RespostaLogin, Usuario } from "../types";
import { api } from "./api";

export async function fazerLogin(email: string, senha: string): Promise<RespostaLogin> {
    const resposta = await api.post<RespostaLogin>("Login", { email, senha });
    return resposta.data;
}

/** Cadastro público: cria sempre uma conta do tipo Comum. */
export async function criarConta(nome: string, email: string, senha: string): Promise<Usuario> {
    const resposta = await api.post<Usuario>("Usuario/cadastro", { nome, email, senha });
    return resposta.data;
}

/** Invalida o token atual na API (logout de verdade). */
export async function sairDaApi(): Promise<void> {
    await api.post("Login/sair");
}

export async function buscarPerfil(): Promise<Usuario> {
    const resposta = await api.get<Usuario>("Usuario/perfil");
    return resposta.data;
}

export async function atualizarPerfil(dados: { nome: string; email: string; senhaAtual?: string; novaSenha?: string }): Promise<void> {
    await api.put("Usuario/perfil", dados);
}
