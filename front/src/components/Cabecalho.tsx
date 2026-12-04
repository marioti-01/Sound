import type { ReactNode } from "react";
import Capa from "./Capa";

/** Cabeçalho grande das páginas de artista, álbum e playlist. */
export default function Cabecalho({ tipo, titulo, capa, semente, icone, redonda, linhas, children }: {
    tipo: string;
    titulo: string;
    capa?: string | null;
    semente: number;
    icone: string;
    redonda?: boolean;
    linhas: ReactNode[];
    children?: ReactNode;
}) {
    return (
        <section className="cabecalho-colecao">
            <Capa src={capa} semente={semente} icone={icone} redonda={redonda} className="cabecalho-capa" />
            <div className="cabecalho-info">
                <span className="eyebrow">{tipo}</span>
                <h1>{titulo}</h1>
                {linhas.map((l, i) => <p key={i}>{l}</p>)}
                {children && <div className="cabecalho-acoes">{children}</div>}
            </div>
        </section>
    );
}
