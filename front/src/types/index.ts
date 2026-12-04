// Formatos que a API CatalogoMusica devolve (JSON em camelCase).

export interface Artista {
    idArtista: number;
    nome: string;
}

export interface Genero {
    idGenero: number;
    nome: string;
}

export interface Musica {
    idMusica: number;
    titulo: string;
    artista: Artista;
    album: string | null;
    dataLancamento: string; // "AAAA-MM-DD"
    duracao: number;        // segundos
    imagemCapa: string | null;
    generos: Genero[];
    possuiAudio: boolean;
}

export interface Pagina<T> {
    items: T[];
    total: number;
    pagina: number;
    tamanhoPagina: number;
}

export interface AlbumResumo {
    nome: string;
    artista: Artista;
    capa: string | null;
    ano: number;
    quantidadeMusicas: number;
}

export interface AlbumDetalhe extends AlbumResumo {
    duracaoTotal: number;
    musicas: Musica[];
}

export interface PlaylistResumo {
    idPlaylist: number;
    nome: string;
    descricao: string | null;
    dataCriacao: string;
    publica: boolean;
    idDono: number;
    nomeDono: string;
    capa: string | null;
    quantidadeMusicas: number;
    duracaoTotal: number;
}

export interface PlaylistItem {
    posicao: number;
    dataAdicao: string;
    musica: Musica;
}

export interface PlaylistDetalhe extends PlaylistResumo {
    musicas: PlaylistItem[];
}

export interface ItemColecao {
    data: string;
    musica: Musica;
}

export interface HistoricoItem {
    idHistorico: number;
    dataReproducao: string;
    musica: Musica;
}

export interface Usuario {
    idUsuario: number;
    nome: string;
    email: string;
    tipoUsuario: "Admin" | "Comum";
    ativo: boolean;
}

export interface RespostaLogin {
    token: string;
    expiracaoUtc: string;
    usuario: Usuario;
}
