import axios from "axios";
import { encerrarSessao, obterToken } from "../services/sessaoService";

// Endereço da API. Para trocar, crie um arquivo .env com VITE_API_URL=https://localhost:7091/api/
export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? "https://localhost:7091/api/"
});

// Coloca o token em toda requisição, quando existir.
api.interceptors.request.use((config) => {
    const token = obterToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Token expirado ou encerrado: limpa a sessão e avisa o resto do app.
api.interceptors.response.use(
    (resposta) => resposta,
    (erro) => {
        const tinhaToken = Boolean(erro.config?.headers?.Authorization);
        if (erro.response?.status === 401 && tinhaToken) {
            encerrarSessao();
            window.dispatchEvent(new Event("sessaoExpirada"));
        }
        return Promise.reject(erro);
    }
);

/** Mensagem amigável para mostrar ao usuário a partir de um erro da API. */
export function mensagemErro(erro: unknown, padrao = "Algo deu errado. Tente de novo."): string {
    if (axios.isAxiosError(erro)) {
        if (!erro.response) return "Não foi possível falar com o servidor. Confira se a API está rodando.";

        const dados = erro.response.data as { mensagem?: string; errors?: Record<string, string[]> } | undefined;
        if (dados?.mensagem) return dados.mensagem;

        const primeiro = dados?.errors ? Object.values(dados.errors).flat()[0] : undefined;
        if (primeiro) return primeiro;
    }
    return padrao;
}

export function statusErro(erro: unknown): number | undefined {
    return axios.isAxiosError(erro) ? erro.response?.status : undefined;
}
