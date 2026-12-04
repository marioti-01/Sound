import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { mensagemErro } from "../api/api";
import { editarPlaylist } from "../api/playlists";
import { useColecao } from "../context/ColecaoContext";
import { useToast } from "../context/ToastContext";
import type { Musica, PlaylistResumo } from "../types";

interface Props {
    playlist?: PlaylistResumo;       // editar
    musicaInicial?: Musica;          // criar já com esta música
    aoFechar: () => void;
    aoSalvar?: () => void;
}

/** Janela para criar ou editar uma playlist. */
export default function PlaylistModal({ playlist, musicaInicial, aoFechar, aoSalvar }: Props) {
    const { novaPlaylist, adicionarNaPlaylist, recarregarPlaylists } = useColecao();
    const { avisar } = useToast();
    const navigate = useNavigate();
    const [nome, setNome] = useState(playlist?.nome ?? "");
    const [descricao, setDescricao] = useState(playlist?.descricao ?? "");
    const [publica, setPublica] = useState(playlist?.publica ?? false);
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        const teclar = (e: KeyboardEvent) => { if (e.key === "Escape") aoFechar(); };
        document.addEventListener("keydown", teclar);
        return () => document.removeEventListener("keydown", teclar);
    }, [aoFechar]);

    async function salvar(e: React.FormEvent) {
        e.preventDefault();
        if (!nome.trim()) return setErro("Dê um nome para a playlist.");
        setSalvando(true);
        setErro("");
        const dados = { nome: nome.trim(), descricao: descricao.trim() || null, publica };
        try {
            if (playlist) {
                await editarPlaylist(playlist.idPlaylist, dados);
                await recarregarPlaylists();
                avisar("Playlist atualizada.", "sucesso");
                aoSalvar?.();
                aoFechar();
            } else {
                const criada = await novaPlaylist(dados);
                if (musicaInicial) await adicionarNaPlaylist(criada.idPlaylist, musicaInicial);
                else avisar("Playlist criada.", "sucesso");
                aoSalvar?.();
                aoFechar();
                if (!musicaInicial) navigate(`/playlist/${criada.idPlaylist}`);
            }
        } catch (falha) {
            setErro(mensagemErro(falha));
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) aoFechar(); }}>
            <form className="modal" role="dialog" aria-modal="true" aria-labelledby="titulo-playlist" onSubmit={salvar}>
                <div className="modal-top">
                    <h2 id="titulo-playlist">{playlist ? "Editar playlist" : "Nova playlist"}</h2>
                    <button type="button" className="icon-btn" aria-label="Fechar" onClick={aoFechar}><i className="fa-solid fa-xmark" /></button>
                </div>
                <label htmlFor="pl-nome">Nome</label>
                <input id="pl-nome" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={100} autoFocus placeholder="Ex.: Pra correr" />
                <label htmlFor="pl-desc">Descrição <span className="opcional">(opcional)</span></label>
                <textarea id="pl-desc" value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={255} rows={3} />
                <label className="switch">
                    <input type="checkbox" checked={publica} onChange={(e) => setPublica(e.target.checked)} />
                    <span className="switch-track" aria-hidden="true"><span /></span>
                    <span>
                        <b>Playlist pública</b>
                        <small>Qualquer pessoa pode ver, mesmo sem conta. Só você edita.</small>
                    </span>
                </label>
                {erro && <p className="login-error" role="alert"><i className="fa-solid fa-circle-exclamation" /> {erro}</p>}
                <div className="modal-acoes">
                    <button type="button" className="ghost-btn" onClick={aoFechar}>Cancelar</button>
                    <button className="red-cta" disabled={salvando}>{salvando ? "Salvando..." : playlist ? "Salvar" : "Criar playlist"}</button>
                </div>
            </form>
        </div>
    );
}
