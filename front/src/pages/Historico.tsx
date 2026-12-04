import { Link } from "react-router-dom";
import { mensagemErro } from "../api/api";
import { limparHistorico, listarHistorico } from "../api/pessoal";
import AppShell from "../components/AppShell";
import { Carregando, TituloPagina, Vazio } from "../components/Carregando";
import { ListaMusicas } from "../components/Musicas";
import { SomenteLogado } from "../components/Protecao";
import { usePlayer } from "../context/PlayerContext";
import { useToast } from "../context/ToastContext";
import { quando } from "../utils/formatar";
import { useCarregar } from "../utils/useCarregar";

function Conteudo() {
    const { atual } = usePlayer();
    const { avisar } = useToast();
    // Atualiza sempre que uma nova música começa a tocar.
    const historico = useCarregar(() => listarHistorico(50), [atual?.idMusica]);
    const itens = historico.dados ?? [];

    async function limpar() {
        try {
            await limparHistorico();
            historico.setDados([]);
            avisar("Histórico apagado.", "sucesso");
        } catch (erro) {
            avisar(mensagemErro(erro), "erro");
        }
    }

    return (
        <>
            <TituloPagina eyebrow="SUA MÚSICA, DO SEU JEITO" titulo="Histórico" texto="Continue de onde você parou.">
                {itens.length > 0 && <button type="button" className="ghost-btn danger" onClick={() => void limpar()}><i className="fa-solid fa-trash" /> Limpar histórico</button>}
            </TituloPagina>
            {historico.carregando && !historico.dados ? <Carregando /> : itens.length
                ? <ListaMusicas musicas={itens.map((i) => i.musica)} detalhes={(_, i) => quando(itens[i].dataReproducao)} />
                : <Vazio icone="fa-clock" titulo="Nada por aqui ainda" texto="As músicas que você ouvir aparecem aqui."><Link to="/explorar" className="red-cta">Explorar músicas</Link></Vazio>}
        </>
    );
}

export default function Historico() {
    return <AppShell><SomenteLogado recurso="seu histórico"><Conteudo /></SomenteLogado></AppShell>;
}
