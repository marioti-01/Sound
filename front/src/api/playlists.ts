import type { PlaylistDetalhe, PlaylistResumo } from "../types";
import { api } from "./api";

export interface DadosPlaylist {
    nome: string;
    descricao?: string | null;
    publica: boolean;
}

export async function listarPlaylistsPublicas(limite = 24, busca?: string): Promise<PlaylistResumo[]> {
    const resposta = await api.get<PlaylistResumo[]>("Playlist/publicas", { params: { limite, busca: busca || undefined } });
    return resposta.data;
}

export async function listarMinhasPlaylists(): Promise<PlaylistResumo[]> {
    const resposta = await api.get<PlaylistResumo[]>("Playlist");
    return resposta.data;
}

export async function buscarPlaylist(id: number): Promise<PlaylistDetalhe> {
    const resposta = await api.get<PlaylistDetalhe>(`Playlist/${id}`);
    return resposta.data;
}

export async function criarPlaylist(dados: DadosPlaylist): Promise<PlaylistDetalhe> {
    const resposta = await api.post<PlaylistDetalhe>("Playlist", dados);
    return resposta.data;
}

export async function editarPlaylist(id: number, dados: DadosPlaylist): Promise<void> {
    await api.put(`Playlist/${id}`, dados);
}

export async function excluirPlaylist(id: number): Promise<void> {
    await api.delete(`Playlist/${id}`);
}

export async function adicionarMusicaNaPlaylist(idPlaylist: number, idMusica: number): Promise<PlaylistDetalhe> {
    const resposta = await api.post<PlaylistDetalhe>(`Playlist/${idPlaylist}/musicas`, { idMusica });
    return resposta.data;
}

export async function removerMusicaDaPlaylist(idPlaylist: number, idMusica: number): Promise<PlaylistDetalhe> {
    const resposta = await api.delete<PlaylistDetalhe>(`Playlist/${idPlaylist}/musicas/${idMusica}`);
    return resposta.data;
}
