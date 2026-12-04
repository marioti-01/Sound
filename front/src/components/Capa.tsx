import { useState } from "react";

interface Props {
    src: string | null | undefined;
    alt?: string;
    className?: string;
    icone?: string;
    semente?: number;
    redonda?: boolean;
}

// Tons de vermelho do Sound para as capas que ainda não têm imagem.
const FUNDOS = [
    "linear-gradient(135deg,#5c0a1a,#1a0a0e)",
    "linear-gradient(135deg,#8c0f26,#22090f)",
    "linear-gradient(135deg,#3d0b16,#0f0a0b)",
    "linear-gradient(135deg,#a8102b,#3a0a14)",
    "linear-gradient(135deg,#2b0a12,#5c0a1a)"
];

/** Imagem de capa com reserva: se não houver imagem (ou ela falhar), mostra um bloco com ícone. */
export default function Capa({ src, alt = "", className = "", icone = "fa-music", semente = 0, redonda = false }: Props) {
    const [falhou, setFalhou] = useState(false);
    const classe = `capa ${redonda ? "capa-redonda" : ""} ${className}`;

    if (src && !falhou) {
        return <img className={classe} src={src} alt={alt} loading="lazy" onError={() => setFalhou(true)} />;
    }

    return (
        <div className={`${classe} capa-vazia`} style={{ background: FUNDOS[Math.abs(semente) % FUNDOS.length] }} role={alt ? "img" : undefined} aria-label={alt || undefined}>
            <i className={`fa-solid ${icone}`} aria-hidden="true" />
        </div>
    );
}
