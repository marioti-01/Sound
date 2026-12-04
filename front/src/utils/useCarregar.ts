import { useCallback, useEffect, useRef, useState } from "react";
import { mensagemErro } from "../api/api";

interface Estado<T> {
    chave: string | null;
    dados: T | null;
    erro: string | null;
}

/**
 * Carrega dados da API e controla os estados de carregando/erro.
 * Busca de novo sempre que algum valor de "dependencias" mudar.
 */
export function useCarregar<T>(buscar: () => Promise<T>, dependencias: unknown[]) {
    const [versao, setVersao] = useState(0);
    const [estado, setEstado] = useState<Estado<T>>({ chave: null, dados: null, erro: null });
    const chave = JSON.stringify([...dependencias, versao]);

    const buscarRef = useRef(buscar);
    useEffect(() => { buscarRef.current = buscar; });

    useEffect(() => {
        let ativo = true;
        buscarRef.current()
            .then((dados) => { if (ativo) setEstado({ chave, dados, erro: null }); })
            .catch((falha) => { if (ativo) setEstado((e) => ({ chave, dados: e.dados, erro: mensagemErro(falha) })); });
        return () => { ativo = false; };
    }, [chave]);

    const recarregar = useCallback(() => setVersao((v) => v + 1), []);
    const setDados = useCallback((dados: T) => setEstado((e) => ({ ...e, dados })), []);

    return {
        dados: estado.dados,
        setDados,
        erro: estado.chave === chave ? estado.erro : null,
        carregando: estado.chave !== chave,
        recarregar
    };
}
