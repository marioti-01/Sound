export function Carregando({ texto = "Carregando..." }: { texto?: string }) {
    return (
        <div className="carregando" role="status">
            <span className="spinner" aria-hidden="true" />
            <span>{texto}</span>
        </div>
    );
}

export function Vazio({ icone, titulo, texto, children }: { icone: string; titulo: string; texto?: string; children?: React.ReactNode }) {
    return (
        <div className="empty-state">
            <i className={`fa-solid ${icone}`} aria-hidden="true" />
            <h2>{titulo}</h2>
            {texto && <p>{texto}</p>}
            {children}
        </div>
    );
}

export function TituloPagina({ eyebrow, titulo, texto, children }: { eyebrow: string; titulo: string; texto?: string; children?: React.ReactNode }) {
    return (
        <div className="page-title">
            <div>
                <span className="eyebrow">{eyebrow}</span>
                <h1>{titulo}</h1>
                {texto && <p>{texto}</p>}
            </div>
            {children && <div className="page-actions">{children}</div>}
        </div>
    );
}
