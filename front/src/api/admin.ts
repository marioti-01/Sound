import type { Artista, Genero } from "../types";
import { api } from "./api";

// Rotas de administrador.

type Progresso = (porcentagem: number) => void;

function comProgresso(aoProgredir?: Progresso) {
    return {
        onUploadProgress: (e: { loaded: number; total?: number }) => {
            if (aoProgredir && e.total) aoProgredir(Math.round((e.loaded / e.total) * 100));
        }
    };
}

export async function cadastrarMusica(dados: FormData, aoProgredir?: Progresso): Promise<void> {
    await api.post("Musica", dados, comProgresso(aoProgredir));
}

export async function editarMusica(id: number, dados: FormData, aoProgredir?: Progresso): Promise<void> {
    await api.put(`Musica/${id}`, dados, comProgresso(aoProgredir));
}

export async function excluirMusica(id: number): Promise<void> {
    await api.delete(`Musica/${id}`);
}

export async function cadastrarArtista(nome: string): Promise<Artista> {
    const resposta = await api.post<Artista>("Artista", { nome });
    return resposta.data;
}

export async function editarArtista(id: number, nome: string): Promise<void> {
    await api.put(`Artista/${id}`, { nome });
}

export async function cadastrarGenero(nome: string): Promise<Genero> {
    const resposta = await api.post<Genero>("Genero", { nome });
    return resposta.data;
}

export async function editarGenero(id: number, nome: string): Promise<void> {
    await api.put(`Genero/${id}`, { nome });
}
