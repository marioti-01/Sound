/** 354 -> "5:54" */
export function duracao(segundos: number): string {
    if (!Number.isFinite(segundos) || segundos < 0) return "0:00";
    const total = Math.floor(segundos);
    const min = Math.floor(total / 60);
    const seg = total % 60;
    return `${min}:${seg.toString().padStart(2, "0")}`;
}

/** 829 -> "13 min", 3900 -> "1 h 5 min" */
export function duracaoLonga(segundos: number): string {
    const min = Math.round(segundos / 60);
    if (min < 60) return `${min} min`;
    const h = Math.floor(min / 60);
    const resto = min % 60;
    return resto ? `${h} h ${resto} min` : `${h} h`;
}

/** "1975-10-31" -> 1975 */
export function ano(data: string): number {
    return Number(data.slice(0, 4));
}

/** Data e hora curtas: "hoje, 14:32", "ontem, 09:10" ou "02/12/2026" */
export function quando(dataIso: string): string {
    const data = new Date(dataIso);
    const hoje = new Date();
    const ontem = new Date();
    ontem.setDate(hoje.getDate() - 1);
    const hora = data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    if (data.toDateString() === hoje.toDateString()) return `hoje, ${hora}`;
    if (data.toDateString() === ontem.toDateString()) return `ontem, ${hora}`;
    return data.toLocaleDateString("pt-BR");
}

export function plural(n: number, singular: string, pluralTexto: string): string {
    return `${n} ${n === 1 ? singular : pluralTexto}`;
}

/** "mm:ss" ou "ss" -> segundos (null se inválido) */
export function lerDuracao(texto: string): number | null {
    const limpo = texto.trim();
    const partes = limpo.split(":");
    if (partes.length === 1 && /^\d+$/.test(limpo)) return Number(limpo);
    if (partes.length === 2 && /^\d+$/.test(partes[0]) && /^\d{1,2}$/.test(partes[1]) && Number(partes[1]) < 60)
        return Number(partes[0]) * 60 + Number(partes[1]);
    return null;
}
