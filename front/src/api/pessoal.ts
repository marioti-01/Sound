import type { HistoricoItem, ItemColecao } from "../types";
import { api } from "./api";

// Recursos pessoais: todos exigem login.

export type Colecao = "Curtida" | "Biblioteca";

export async function listarColecao(colecao: Colecao): Promise<ItemColecao[]> {
    const resposta = await api.get<ItemColecao[]>(colecao);
    return resposta.data;
}

export async function listarIdsDaColecao(colecao: Colecao): Promise<number[]> {
    const resposta = await api.get<number[]>(`${colecao}/ids`);
    return resposta.data;
}

export async function adicionarNaColecao(colecao: Colecao, idMusica: number): Promise<void> {
    await api.post(`${colecao}/${idMusica}`);
}

export async function removerDaColecao(colecao: Colecao, idMusica: number): Promise<void> {
    await api.delete(`${colecao}/${idMusica}`);
}

export async function listarHistorico(limite = 50): Promise<HistoricoItem[]> {
    const resposta = await api.get<HistoricoItem[]>("Historico", { params: { limite } });
    return resposta.data;
}

export async function limparHistorico(): Promise<void> {
    await api.delete("Historico");
}
