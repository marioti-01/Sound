import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

type Tipo = "sucesso" | "erro" | "info";
interface Aviso { id: number; texto: string; tipo: Tipo }

interface ToastCtx {
    avisar: (texto: string, tipo?: Tipo) => void;
}

const Ctx = createContext<ToastCtx | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
    const [avisos, setAvisos] = useState<Aviso[]>([]);
    const proximoId = useRef(1);

    const avisar = useCallback((texto: string, tipo: Tipo = "info") => {
        const id = proximoId.current++;
        setAvisos((lista) => [...lista.slice(-2), { id, texto, tipo }]);
        window.setTimeout(() => setAvisos((lista) => lista.filter((a) => a.id !== id)), 3500);
    }, []);

    const valor = useMemo(() => ({ avisar }), [avisar]);

    return (
        <Ctx.Provider value={valor}>
            {children}
            <div className="toasts" role="status" aria-live="polite">
                {avisos.map((a) => (
                    <div key={a.id} className={`toast toast-${a.tipo}`}>
                        <i className={`fa-solid ${a.tipo === "erro" ? "fa-circle-exclamation" : a.tipo === "sucesso" ? "fa-circle-check" : "fa-circle-info"}`} />
                        <span>{a.texto}</span>
                    </div>
                ))}
            </div>
        </Ctx.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
    const valor = useContext(Ctx);
    if (!valor) throw new Error("ToastProvider ausente");
    return valor;
}
