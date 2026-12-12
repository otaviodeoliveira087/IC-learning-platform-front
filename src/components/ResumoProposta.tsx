export type Proposta = {
    cur_descricao: string;
    cur_carga_horaria?: number | null;
    cur_modulos_propostos?: { resumo: string }[] | null;
};

export default function ResumoProposta({ proposta }: { proposta: Proposta }) {
    const modulos = proposta.cur_modulos_propostos;
    if (!Array.isArray(modulos) || !modulos.length) return <p className="mt-4 whitespace-pre-wrap break-words text-slate-300">{proposta.cur_descricao}</p>;
    return <div className="mt-5 space-y-4">
        <p className="text-sm font-semibold text-blue-200">{proposta.cur_carga_horaria?.toLocaleString("pt-BR")} horas no total · {modulos.length} {modulos.length === 1 ? "módulo sugerido" : "módulos sugeridos"}</p>
        <ol className="space-y-3">{modulos.map((modulo, i) => <li key={i} className="rounded-xl border border-slate-700 bg-gray-950 p-4">
            <p className="mb-2 text-sm font-semibold text-slate-200">Módulo {i + 1}</p>
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-300">{modulo.resumo}</p>
        </li>)}</ol>
    </div>;
}
