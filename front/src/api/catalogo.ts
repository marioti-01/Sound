import type { AlbumDetalhe, AlbumResumo, Artista, Genero, Musica, Pagina } from "../types";
import { api } from "./api";

export interface FiltroMusicas {
    pagina?: number;
    tamanhoPagina?: number;
    busca?: string;
    idGenero?: number;
    idArtista?: number;
    ordenar?: "titulo" | "recentes" | "lancamento";
}

export async function listarMusicas(filtro: FiltroMusicas = {}): Promise<Pagina<Musica>> {
    const resposta = await api.get<Pagina<Musica>>("Musica", {
        params: { pagina: 1, tamanhoPagina: 20, ...filtro, busca: filtro.busca || undefined }
    });
    return resposta.data;
}

export async function buscarMusica(id: number): Promise<Musica> {
    const resposta = await api.get<Musica>(`Musica/${id}`);
    return resposta.data;
}

/** Exige login. Grava no histórico e devolve o endereço do áudio. */
export async function reproduzirMusica(id: number): Promise<string> {
    const resposta = await api.post<{ idMusica: number; audioUrl: string }>(`Musica/${id}/reproduzir`);
    return resposta.data.audioUrl;
}

export async function listarArtistas(busca?: string): Promise<Artista[]> {
    const resposta = await api.get<Artista[]>("Artista", { params: { busca: busca || undefined } });
    return resposta.data;
}

export async function buscarArtista(id: number): Promise<Artista> {
    const resposta = await api.get<Artista>(`Artista/${id}`);
    return resposta.data;
}

export async function listarGeneros(): Promise<Genero[]> {
    const resposta = await api.get<Genero[]>("Genero");
    return resposta.data;
}

export async function listarAlbuns(filtro: { busca?: string; idArtista?: number; limite?: number } = {}): Promise<AlbumResumo[]> {
    const resposta = await api.get<AlbumResumo[]>("Album", {
        params: { limite: 24, ...filtro, busca: filtro.busca || undefined }
    });
    return resposta.data;
}

export async function buscarAlbum(idArtista: number, nome: string): Promise<AlbumDetalhe> {
    const resposta = await api.get<AlbumDetalhe>(`Album/${idArtista}/${encodeURIComponent(nome)}`);
    return resposta.data;
}
