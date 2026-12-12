import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import NavBar from "../components/NavBar";
import { CreateCurso } from "../service/cursoService";

export default function ProporCurso() {
    const [form, setForm] = useState({ cur_titulo: "", cur_carga_horaria: "" });
    const [modulos, setModulos] = useState([""]);
    const [avisoModulos, setAvisoModulos] = useState("");
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);
    const navigate = useNavigate();

    async function enviar(event: React.FormEvent) {
        event.preventDefault();
        if (enviando) return;
        setEnviando(true);
        setErro(null);
        try {
            await CreateCurso({ cur_titulo: form.cur_titulo.trim(), cur_carga_horaria: Number(form.cur_carga_horaria), cur_modulos_propostos: modulos.map(resumo => ({ resumo: resumo.trim() })) });
            navigate("/meus-cursos", { state: { message: "Proposta enviada. Após a aprovação, você poderá preparar a capa, os materiais e as avaliações." } });
        } catch (error) {
            const message = axios.isAxiosError(error) ? error.response?.data?.message : null;
            setErro(typeof message === "string" ? message : Array.isArray(message) ? message.join(" ") : "Não foi possível enviar a proposta. Tente novamente.");
        } finally { setEnviando(false); }
    }

    return <div className="min-h-screen bg-gray-950 text-white">
        <NavBar />
        <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-blue-300">Primeiro passo</p>
            <h1 className="text-3xl font-bold">Propor um curso</h1>
            <p className="mt-4 leading-relaxed text-slate-300">Apresente um nome provisório, a carga horária total e o que pretende ensinar em cada módulo. A administração vai avaliar essa proposta antes de você preparar o curso.</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">Capa, materiais e avaliações ficam para depois da aprovação. Você não precisa enviar arquivos agora.</p>
            <form onSubmit={enviar} aria-busy={enviando} className="mt-7 space-y-6 rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-8">
                <div><label htmlFor="cur_titulo" className="mb-2 block font-medium">Nome provisório do curso</label>
                    <input id="cur_titulo" value={form.cur_titulo} onChange={e => setForm({ ...form, cur_titulo: e.target.value })} required maxLength={200} disabled={enviando}
                        placeholder="Ex.: Introdução à cibersegurança" className="w-full min-w-0 rounded-xl border border-slate-600 bg-gray-950 p-3" /></div>
                <div className="grid gap-5 sm:grid-cols-2">
                    <div><label htmlFor="carga-horaria" className="mb-2 block font-medium">Carga horária total (horas)</label>
                        <input id="carga-horaria" type="number" min={0.25} max={10000} step={0.01} required value={form.cur_carga_horaria} onChange={e => setForm({ ...form, cur_carga_horaria: e.target.value })} disabled={enviando} placeholder="Ex.: 12" className="w-full min-w-0 rounded-xl border border-slate-600 bg-gray-950 p-3" /></div>
                    <div><label htmlFor="numero-modulos" className="mb-2 block font-medium">Quantidade sugerida de módulos</label>
                        <input id="numero-modulos" type="number" min={1} max={50} value={modulos.length} disabled={enviando} aria-describedby="modulos-ajuda" onChange={e => {
                            const n = Number(e.target.value);
                            if (!Number.isSafeInteger(n) || n < 1 || n > 50) return;
                            if (n < modulos.length && modulos.slice(n).some(m => m.trim())) { setAvisoModulos("Para reduzir a quantidade, limpe primeiro os resumos dos últimos módulos."); return; }
                            setAvisoModulos(""); setModulos(prev => Array.from({ length: n }, (_, i) => prev[i] ?? ""));
                        }} className="w-full min-w-0 rounded-xl border border-slate-600 bg-gray-950 p-3" /></div>
                </div>
                <p id="modulos-ajuda" className="text-sm leading-relaxed text-slate-400">É uma sugestão de organização. Os módulos e materiais do curso serão criados depois da aprovação.</p>
                {avisoModulos && <p role="status" className="text-sm text-amber-200">{avisoModulos}</p>}
                <fieldset className="space-y-5"><legend className="mb-3 font-semibold">Conteúdo resumido de cada módulo</legend>
                    {modulos.map((resumo, i) => <div key={i}>
                        <label htmlFor={`modulo-${i}`} className="mb-2 block text-sm font-medium">Resumo do módulo {i + 1}</label>
                        <textarea id={`modulo-${i}`} value={resumo} onChange={e => setModulos(prev => prev.map((m, j) => j === i ? e.target.value : m))} required maxLength={1000} rows={3} disabled={enviando} placeholder="Descreva brevemente os assuntos que serão abordados." className="w-full min-w-0 rounded-xl border border-slate-600 bg-gray-950 p-3" />
                    </div>)}
                </fieldset>
                {erro && <p role="alert" className="rounded-xl border border-red-800 bg-red-900/20 p-4 text-red-200">{erro}</p>}
                <button disabled={enviando || !form.cur_titulo.trim() || !form.cur_carga_horaria || modulos.some(m => !m.trim())} className="min-h-11 w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500 disabled:opacity-50">{enviando ? "Enviando..." : "Enviar proposta para análise"}</button>
            </form>
        </main>
    </div>;
}
