import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import NavBar from "../components/NavBar";
import { CreateCurso } from "../service/cursoService";

export default function ProporCurso() {
    const [form, setForm] = useState({ cur_titulo: "", cur_descricao: "" });
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);
    const navigate = useNavigate();

    async function enviar(event: React.FormEvent) {
        event.preventDefault();
        if (enviando) return;
        setEnviando(true);
        setErro(null);
        try {
            await CreateCurso({ cur_titulo: form.cur_titulo.trim(), cur_descricao: form.cur_descricao.trim() });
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
            <p className="mt-4 leading-relaxed text-slate-300">Conte sua ideia para a administração. Você só precisa de um título e um resumo do que pretende ensinar.</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">Capa, materiais e avaliações ficam para depois da aprovação. Você não precisa enviar arquivos agora.</p>
            <form onSubmit={enviar} aria-busy={enviando} className="mt-7 space-y-6 rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-8">
                <div><label htmlFor="cur_titulo" className="mb-2 block font-medium">Título do curso</label>
                    <input id="cur_titulo" value={form.cur_titulo} onChange={e => setForm({ ...form, cur_titulo: e.target.value })} required maxLength={200} disabled={enviando}
                        placeholder="Ex.: Introdução à cibersegurança" className="w-full min-w-0 rounded-xl border border-slate-600 bg-gray-950 p-3" /></div>
                <div><label htmlFor="cur_descricao" className="mb-2 block font-medium">Resumo da proposta</label>
                    <textarea id="cur_descricao" value={form.cur_descricao} onChange={e => setForm({ ...form, cur_descricao: e.target.value })} required maxLength={5000} disabled={enviando} rows={7}
                        aria-describedby="resumo-ajuda" placeholder="O que você quer ensinar? Quais assuntos pretende abordar?"
                        className="w-full min-w-0 rounded-xl border border-slate-600 bg-gray-950 p-3" />
                    <p id="resumo-ajuda" className="mt-2 text-sm text-slate-400">Descreva a ideia para que a administração avalie se ela combina com a plataforma.</p></div>
                {erro && <p role="alert" className="rounded-xl border border-red-800 bg-red-900/20 p-4 text-red-200">{erro}</p>}
                <button disabled={enviando || !form.cur_titulo.trim() || !form.cur_descricao.trim()} className="min-h-11 w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500 disabled:opacity-50">{enviando ? "Enviando..." : "Enviar proposta para análise"}</button>
            </form>
        </main>
    </div>;
}
