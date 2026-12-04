import { useEffect, useMemo, useState } from "react";
import { mensagemErro } from "../../api/api";
import { cadastrarMusica, editarMusica } from "../../api/admin";
import type { Artista, Genero, Musica } from "../../types";
import { duracao, lerDuracao } from "../../utils/formatar";
import Capa from "../../components/Capa";

interface Props {
    musica?: Musica;
    artistas: Artista[];
    generos: Genero[];
    aoFechar: () => void;
    aoSalvar: () => void;
}

/** Formulário de cadastro/edição de música, com capa e áudio. */
export default function MusicaForm({ musica, artistas, generos, aoFechar, aoSalvar }: Props) {
    const [titulo, setTitulo] = useState(musica?.titulo ?? "");
    const [idArtista, setIdArtista] = useState(musica ? String(musica.artista.idArtista) : "");
    const [album, setAlbum] = useState(musica?.album ?? "");
    const [data, setData] = useState(musica?.dataLancamento ?? "");
    const [tempo, setTempo] = useState(musica ? duracao(musica.duracao) : "");
    const [idsGeneros, setIdsGeneros] = useState<number[]>(musica?.generos.map((g) => g.idGenero) ?? []);
    const [arquivoCapa, setArquivoCapa] = useState<File | null>(null);
    const [urlCapa, setUrlCapa] = useState("");
    const [removerCapa, setRemoverCapa] = useState(false);
    const [arquivoAudio, setArquivoAudio] = useState<File | null>(null);
    const [urlAudio, setUrlAudio] = useState("");
    const [removerAudio, setRemoverAudio] = useState(false);
    const [erro, setErro] = useState("");
    const [progresso, setProgresso] = useState<number | null>(null);

    const previaCapa = useMemo(() => (arquivoCapa ? URL.createObjectURL(arquivoCapa) : null), [arquivoCapa]);
    useEffect(() => () => { if (previaCapa) URL.revokeObjectURL(previaCapa); }, [previaCapa]);

    useEffect(() => {
        const teclar = (e: KeyboardEvent) => { if (e.key === "Escape" && progresso === null) aoFechar(); };
        document.addEventListener("keydown", teclar);
        return () => document.removeEventListener("keydown", teclar);
    }, [aoFechar, progresso]);

    // Ao escolher um áudio, preenche a duração sozinho a partir do arquivo.
    function escolherAudio(arquivo: File | null) {
        setArquivoAudio(arquivo);
        if (!arquivo) return;
        setUrlAudio("");
        setRemoverAudio(false);
        const url = URL.createObjectURL(arquivo);
        const leitor = new Audio();
        leitor.preload = "metadata";
        leitor.onloadedmetadata = () => {
            if (Number.isFinite(leitor.duration) && leitor.duration > 0) setTempo(duracao(Math.round(leitor.duration)));
            URL.revokeObjectURL(url);
        };
        leitor.onerror = () => URL.revokeObjectURL(url);
        leitor.src = url;
    }

    function alternarGenero(id: number) {
        setIdsGeneros((atual) => (atual.includes(id) ? atual.filter((g) => g !== id) : [...atual, id]));
    }

    async function salvar(e: React.FormEvent) {
        e.preventDefault();
        setErro("");
        const segundos = lerDuracao(tempo);
        if (!titulo.trim()) return setErro("Informe o título.");
        if (!idArtista) return setErro("Escolha o artista.");
        if (!data) return setErro("Informe a data de lançamento.");
        if (!segundos) return setErro("Informe a duração no formato mm:ss (ex.: 3:45).");
        if (idsGeneros.length === 0) return setErro("Escolha pelo menos um gênero.");

        const form = new FormData();
        form.append("Titulo", titulo.trim());
        form.append("IdArtista", idArtista);
        if (album.trim()) form.append("Album", album.trim());
        form.append("DataLancamento", data);
        form.append("Duracao", String(segundos));
        idsGeneros.forEach((id) => form.append("IdGeneros", String(id)));
        if (arquivoCapa) form.append("ArquivoImagem", arquivoCapa);
        else if (urlCapa.trim()) form.append("ImagemCapa", urlCapa.trim());
        else if (removerCapa) form.append("RemoverCapa", "true");
        if (arquivoAudio) form.append("ArquivoAudio", arquivoAudio);
        else if (urlAudio.trim()) form.append("AudioUrl", urlAudio.trim());
        else if (removerAudio) form.append("RemoverAudio", "true");

        setProgresso(0);
        try {
            if (musica) await editarMusica(musica.idMusica, form, setProgresso);
            else await cadastrarMusica(form, setProgresso);
            aoSalvar();
            aoFechar();
        } catch (falha) {
            setErro(mensagemErro(falha));
        } finally {
            setProgresso(null);
        }
    }

    const capaAtual = removerCapa ? null : previaCapa ?? (urlCapa.trim() || musica?.imagemCapa);

    return (
        <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget && progresso === null) aoFechar(); }}>
            <form className="modal modal-largo" role="dialog" aria-modal="true" aria-labelledby="titulo-musica" onSubmit={salvar} noValidate>
                <div className="modal-top">
                    <h2 id="titulo-musica">{musica ? "Editar música" : "Nova música"}</h2>
                    <button type="button" className="icon-btn" aria-label="Fechar" onClick={aoFechar} disabled={progresso !== null}><i className="fa-solid fa-xmark" /></button>
                </div>

                <div className="form-colunas">
                    <div className="form-coluna">
                        <label htmlFor="m-titulo">Título *</label>
                        <input id="m-titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={100} />

                        <label htmlFor="m-artista">Artista *</label>
                        <select id="m-artista" value={idArtista} onChange={(e) => setIdArtista(e.target.value)}>
                            <option value="">Escolha o artista</option>
                            {artistas.map((a) => <option key={a.idArtista} value={a.idArtista}>{a.nome}</option>)}
                        </select>

                        <label htmlFor="m-album">Álbum <span className="opcional">(opcional)</span></label>
                        <input id="m-album" value={album} onChange={(e) => setAlbum(e.target.value)} maxLength={100} />

                        <div className="form-linha">
                            <div>
                                <label htmlFor="m-data">Lançamento *</label>
                                <input id="m-data" type="date" min="1860-01-01" max={new Date().toISOString().slice(0, 10)} value={data} onChange={(e) => setData(e.target.value)} />
                            </div>
                            <div>
                                <label htmlFor="m-duracao">Duração *</label>
                                <input id="m-duracao" placeholder="mm:ss" value={tempo} onChange={(e) => setTempo(e.target.value)} />
                            </div>
                        </div>

                        <fieldset>
                            <legend>Gêneros *</legend>
                            <div className="filter-chips compacto">
                                {generos.map((g) => (
                                    <button type="button" key={g.idGenero} aria-pressed={idsGeneros.includes(g.idGenero)} className={idsGeneros.includes(g.idGenero) ? "active" : ""} onClick={() => alternarGenero(g.idGenero)}>
                                        {g.nome}
                                    </button>
                                ))}
                            </div>
                        </fieldset>
                    </div>

                    <div className="form-coluna">
                        <span className="rotulo">Capa</span>
                        <div className="capa-upload">
                            <Capa src={capaAtual} semente={musica?.idMusica ?? 0} />
                            <div>
                                <label className="ghost-btn arquivo">
                                    <i className="fa-solid fa-image" /> {arquivoCapa ? arquivoCapa.name : "Escolher imagem"}
                                    <input type="file" accept=".jpg,.jpeg,.png,.webp,.gif" onChange={(e) => { setArquivoCapa(e.target.files?.[0] ?? null); setUrlCapa(""); setRemoverCapa(false); }} />
                                </label>
                                <small>JPG, PNG, WEBP ou GIF até 10 MB</small>
                            </div>
                        </div>
                        <input aria-label="Ou cole o link da imagem" placeholder="ou cole o link da imagem (https://...)" value={urlCapa} onChange={(e) => { setUrlCapa(e.target.value); setArquivoCapa(null); }} disabled={Boolean(arquivoCapa)} />
                        {musica?.imagemCapa && !arquivoCapa && !urlCapa && (
                            <label className="check"><input type="checkbox" checked={removerCapa} onChange={(e) => setRemoverCapa(e.target.checked)} /> Remover a capa atual</label>
                        )}

                        <span className="rotulo">Áudio</span>
                        <div className="audio-status">
                            <i className={`fa-solid ${musica?.possuiAudio && !removerAudio ? "fa-circle-check" : "fa-circle-minus"}`} />
                            <span>{arquivoAudio ? `Novo: ${arquivoAudio.name}` : musica?.possuiAudio && !removerAudio ? "Esta música já tem áudio." : "Sem áudio: a música não poderá ser tocada."}</span>
                        </div>
                        <label className="ghost-btn arquivo">
                            <i className="fa-solid fa-file-audio" /> {arquivoAudio ? "Trocar arquivo" : "Escolher áudio"}
                            <input type="file" accept=".mp3,.wav,.ogg,.m4a,.aac,.flac,audio/*" onChange={(e) => escolherAudio(e.target.files?.[0] ?? null)} />
                        </label>
                        <small className="dica">MP3, WAV, OGG, M4A, AAC ou FLAC até 50 MB. A duração é preenchida sozinha.</small>
                        <input aria-label="Ou cole o link do áudio" placeholder="ou cole o link do áudio (https://...mp3)" value={urlAudio} onChange={(e) => { setUrlAudio(e.target.value); setArquivoAudio(null); }} disabled={Boolean(arquivoAudio)} />
                        {musica?.possuiAudio && !arquivoAudio && !urlAudio && (
                            <label className="check"><input type="checkbox" checked={removerAudio} onChange={(e) => setRemoverAudio(e.target.checked)} /> Remover o áudio atual</label>
                        )}
                    </div>
                </div>

                {erro && <p className="login-error" role="alert"><i className="fa-solid fa-circle-exclamation" /> {erro}</p>}
                {progresso !== null && (
                    <div className="upload-progresso" role="progressbar" aria-valuenow={progresso} aria-valuemin={0} aria-valuemax={100}>
                        <div style={{ width: `${progresso}%` }} />
                        <span>{progresso < 100 ? `Enviando... ${progresso}%` : "Processando no servidor..."}</span>
                    </div>
                )}
                <div className="modal-acoes">
                    <button type="button" className="ghost-btn" onClick={aoFechar} disabled={progresso !== null}>Cancelar</button>
                    <button className="red-cta" disabled={progresso !== null}>{musica ? "Salvar alterações" : "Cadastrar música"}</button>
                </div>
            </form>
        </div>
    );
}
