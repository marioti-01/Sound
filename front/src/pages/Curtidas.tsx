import { Link } from "react-router-dom";
import { listarColecao } from "../api/pessoal";
import AppShell from "../components/AppShell";
import { Carregando, TituloPagina, Vazio } from "../components/Carregando";
import { ListaMusicas } from "../components/Musicas";
import { SomenteLogado } from "../components/Protecao";
import { useColecao } from "../context/ColecaoContext";
import { usePlayer } from "../context/PlayerContext";
import { plural } from "../utils/formatar";
import { useCarregar } from "../utils/useCarregar";

function Conteudo() {
    const { curtidas, versao } = useColecao();
    const { tocarLista } = usePlayer();
    const lista = useCarregar(() => listarColecao("Curtida"), [versao]);
    // Some na hora quando o usuário descurte nesta página.
    const musicas = (lista.dados ?? []).map((i) => i.musica).filter((m) => curtidas.has(m.idMusica) || curtidas.size === 0);

    return (
        <>
            <TituloPagina eyebrow="SUA MÚSICA, DO SEU JEITO" titulo="Músicas curtidas" texto="As faixas que conquistaram seu coração.">
                {musicas.length > 0 && <button type="button" className="red-cta" onClick={() => tocarLista(musicas)}><i className="fa-solid fa-play" /> Tocar {plural(musicas.length, "música", "músicas")}</button>}
            </TituloPagina>
            {lista.carregando && !lista.dados ? <Carregando /> : musicas.length
                ? <ListaMusicas musicas={musicas} />
                : <Vazio icone="fa-heart" titulo="Nada por aqui ainda" texto="Toque no coração de uma música para ela aparecer aqui."><Link to="/explorar" className="red-cta">Explorar músicas</Link></Vazio>}
        </>
    );
}

export default function Curtidas() {
    return <AppShell><SomenteLogado recurso="suas curtidas"><Conteudo /></SomenteLogado></AppShell>;
}
