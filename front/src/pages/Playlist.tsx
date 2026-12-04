import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { mensagemErro } from "../api/api";
import { buscarPlaylist, excluirPlaylist, removerMusicaDaPlaylist } from "../api/playlists";
import AppShell from "../components/AppShell";
import Cabecalho from "../components/Cabecalho";
import { Carregando, Vazio } from "../components/Carregando";
import { ListaMusicas } from "../components/Musicas";
import PlaylistModal from "../components/PlaylistModal";
import { useAuth } from "../context/AuthContext";
import { useColecao } from "../context/ColecaoContext";
import { usePlayer } from "../context/PlayerContext";
import { useToast } from "../context/ToastContext";
import { duracaoLonga, plural } from "../utils/formatar";
import { useCarregar } from "../utils/useCarregar";

export default function Playlist() {
    const id = Number(useParams().id);
    const navigate = useNavigate();
    const { usuario } = useAuth();
    const { recarregarPlaylists, versao } = useColecao();
    const { tocarLista } = usePlayer();
    const { avisar } = useToast();
    const [editando, setEditando] = useState(false);
    const [confirmarExclusao, setConfirmarExclusao] = useState(false);

    // Recarrega quando o usuário entra/sai (playlist privada) ou quando algo muda nas coleções.
    const playlist = useCarregar(() => buscarPlaylist(id), [id, usuario?.idUsuario, versao]);

    if (playlist.carregando && !playlist.dados) return <AppShell><Carregando /></AppShell>;
    if (playlist.erro || !playlist.dados) {
        return (
            <AppShell>
                <Vazio icone="fa-list" titulo="Playlist não encontrada" texto={usuario ? "Ela não existe ou é privada de outra pessoa." : "Ela não existe ou é privada. Se for sua, entre na sua conta."} />
            </AppShell>
        );
    }

    const p = playlist.dados;
    const dono = usuario?.idUsuario === p.idDono;
    const musicas = p.musicas.map((i) => i.musica);

    async function remover(idMusica: number) {
        try {
            playlist.setDados(await removerMusicaDaPlaylist(id, idMusica));
            await recarregarPlaylists();
        } catch (erro) {
            avisar(mensagemErro(erro), "erro");
        }
    }

    async function excluir() {
        try {
            await excluirPlaylist(id);
            await recarregarPlaylists();
            avisar("Playlist excluída.", "sucesso");
            navigate("/biblioteca");
        } catch (erro) {
            avisar(mensagemErro(erro), "erro");
        }
    }

    return (
        <AppShell>
            <Cabecalho
                tipo={p.publica ? "PLAYLIST PÚBLICA" : "PLAYLIST PRIVADA"}
                titulo={p.nome}
                capa={p.capa}
                semente={p.idPlaylist}
                icone="fa-list"
                linhas={[
                    ...(p.descricao ? [p.descricao] : []),
                    <>por <b>{dono ? "você" : p.nomeDono}</b> · {plural(p.quantidadeMusicas, "música", "músicas")} · {duracaoLonga(p.duracaoTotal)}</>
                ]}
            >
                <button type="button" className="red-cta" disabled={!musicas.length} onClick={() => tocarLista(musicas)}><i className="fa-solid fa-play" /> Tocar</button>
                {dono && (
                    <>
                        <button type="button" className="ghost-btn" onClick={() => setEditando(true)}><i className="fa-solid fa-pen" /> Editar</button>
                        <button type="button" className="ghost-btn danger" onClick={() => setConfirmarExclusao(true)}><i className="fa-solid fa-trash" /> Excluir</button>
                    </>
                )}
            </Cabecalho>

            {confirmarExclusao && (
                <div className="confirmacao" role="alertdialog" aria-label="Confirmar exclusão">
                    <i className="fa-solid fa-trash" />
                    <div><b>Excluir “{p.nome}”?</b><span>As músicas continuam no catálogo. Essa ação não pode ser desfeita.</span></div>
                    <button type="button" className="ghost-btn" onClick={() => setConfirmarExclusao(false)}>Cancelar</button>
                    <button type="button" className="red-cta" onClick={() => void excluir()}>Excluir playlist</button>
                </div>
            )}

            {musicas.length === 0
                ? <Vazio icone="fa-music" titulo="Playlist vazia" texto={dono ? "Use o menu “...” de qualquer música para adicionar aqui." : "O dono ainda não adicionou músicas."} />
                : <ListaMusicas musicas={musicas} extra={dono ? (m) => ({ texto: "Remover desta playlist", icone: "fa-minus", acao: () => void remover(m.idMusica) }) : undefined} />}

            {editando && <PlaylistModal playlist={p} aoFechar={() => setEditando(false)} aoSalvar={playlist.recarregar} />}
        </AppShell>
    );
}
