import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";
import { Vazio } from "../components/Carregando";

export default function NaoEncontrada() {
    return (
        <AppShell>
            <Vazio icone="fa-compact-disc" titulo="Página não encontrada" texto="Esse som não existe por aqui.">
                <Link to="/home" className="red-cta">Voltar para o início</Link>
            </Vazio>
        </AppShell>
    );
}
