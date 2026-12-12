import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import NavBar from "../components/NavBar";
import CourseCover from "../components/CourseCover";
import ResumoProposta, { type Proposta } from "../components/ResumoProposta";
import { GetCursoId, AtualizarCapa, PublicarCurso } from "../service/cursoService";

type Curso = Proposta & { cur_titulo: string; cur_status: string; cur_publicado: boolean; cur_capa_url: string; podeEditar: boolean; modulos: { materais: unknown[] }[] };
export default function PrepararCurso() {
    const [params] = useSearchParams();
    const id = Number(params.get("id"));
    if (!Number.isSafeInteger(id) || id < 1) return <div className="min-h-screen bg-gray-950 text-white"><NavBar /><main className="mx-auto max-w-3xl p-6"><h1 className="text-2xl font-bold">Proposta não encontrada</h1><Link to="/meus-cursos" className="mt-5 inline-block text-blue-300">Voltar aos meus cursos</Link></main></div>;
    return <ConteudoPrepararCurso key={id} id={id} />;
}

function ConteudoPrepararCurso({ id }: { id: number }) {
    const navigate = useNavigate();
    const [curso, setCurso] = useState<Curso | null>(null);
    const [erro, setErro] = useState<string | null>(null);
    const [aviso, setAviso] = useState("");
    const [arquivo, setArquivo] = useState<File | null>(null);
    const [ocupado, setOcupado] = useState(false);
    useEffect(() => {
        let ativo = true;
        if (!Number.isSafeInteger(id) || id < 1) return;
        GetCursoId(String(id)).then(data => {
            if (!ativo) return;
            if (!data?.podeEditar) { setErro("Proposta não encontrada ou sem permissão de edição."); return; }
            setCurso(data);
        })
            .catch(() => { if (ativo) setErro("Não foi possível carregar a proposta."); });
        return () => { ativo = false; };
    }, [id]);
    async function executar(acao: "capa" | "publicar") {
        if (ocupado || (acao === "capa" && !arquivo)) return;
        setOcupado(true); setErro(null); setAviso("");
        try {
            if (acao === "capa") {
                const data = new FormData(); data.set("file", arquivo!);
                const result = await AtualizarCapa(id, data);
                setCurso(c => c ? { ...c, cur_capa_url: result.cur_capa_url } : c);
                setAviso("Capa salva.");
            } else {
                await PublicarCurso(id);
                navigate("/meus-cursos", { state: { message: "Curso publicado. Agora ele aparece no catálogo e aceita matrículas." } });
            }
        } catch (error) {
            const message = axios.isAxiosError(error) ? error.response?.data?.message : null;
            setErro(typeof message === "string" ? message : "Não foi possível concluir. Tente novamente.");
        } finally { setOcupado(false); }
    }
    const aprovado = curso?.cur_status === "ATIVO" && curso.podeEditar;
    const materiais = curso?.modulos?.reduce((n, m) => n + m.materais.length, 0) ?? 0;
    return <div className="min-h-screen bg-gray-950 text-white"><NavBar />
        <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
            <Link to="/meus-cursos" className="inline-flex min-h-11 items-center text-blue-300">← Meus cursos</Link>
            <h1 className="mt-4 break-words text-3xl font-bold">{curso?.cur_titulo ?? "Preparar curso"}</h1>
            {curso && <ResumoProposta proposta={curso} />}
            {erro && <p role="alert" className="mt-5 rounded-xl border border-red-800 bg-red-900/20 p-4 text-red-200">{erro}</p>}
            {aviso && <p role="status" className="mt-5 text-emerald-300">{aviso}</p>}
            {!curso && !erro && <p role="status" className="mt-5">Carregando proposta...</p>}
            {curso && !aprovado && <p className="mt-6 rounded-xl border border-amber-800 bg-amber-900/20 p-5">{curso.cur_status === "REJEITADO" ? "A proposta não foi aprovada. Você pode enviar outra ideia." : "Sua proposta aguarda aprovação. A preparação do conteúdo será liberada depois da análise."}</p>}
            {aprovado && <>
                <Link to={`/detalhe-curso?id=${id}`} className="mt-6 inline-flex min-h-11 items-center text-blue-300 underline">Visualizar o curso e seus materiais</Link>
                <section className="mt-7 rounded-2xl border border-slate-700 bg-slate-900 p-5">
                    <h2 className="mb-4 text-xl font-semibold">1. Capa do curso</h2>
                    <CourseCover src={curso.cur_capa_url} title={curso.cur_titulo} />
                    <label htmlFor="capa" className="mb-2 mt-4 block text-sm text-slate-300">JPG, PNG ou WebP, até 5 MB</label>
                    <input id="capa" type="file" accept="image/jpeg,image/png,image/webp" disabled={ocupado} onChange={e => setArquivo(e.target.files?.[0] ?? null)} className="w-full min-w-0 rounded-lg bg-gray-950 p-3" />
                    <button onClick={() => void executar("capa")} disabled={!arquivo || ocupado} className="mt-4 min-h-11 rounded-xl bg-blue-600 px-5 py-3 disabled:opacity-50">Salvar capa</button>
                </section>
                <section className="mt-6 rounded-2xl border border-slate-700 bg-slate-900 p-5">
                    <h2 className="text-xl font-semibold">2. Prepare o conteúdo</h2>
                    <p className="mt-3 text-slate-300">Crie os módulos e adicione materiais. Depois, configure o banco de questões das avaliações.</p>
                    <div className="mt-5 flex flex-wrap gap-3">{[["/criar-modulo", "Criar módulo"], ["/criar-material", "Adicionar material"], ["/criar-avaliacao", "Criar avaliação"]].map(([path, label]) => <Link key={path} to={path} className="inline-flex min-h-11 items-center rounded-xl border border-slate-600 px-4 py-2 hover:bg-slate-800">{label}</Link>)}</div>
                </section>
                <section className="mt-6 rounded-2xl border border-slate-700 bg-slate-900 p-5">
                    <h2 className="text-xl font-semibold">3. Publique quando estiver pronto</h2>
                    <p className="mt-3 text-slate-300">{curso.cur_publicado ? "Este curso já está publicado." : "Enquanto você prepara o curso, ele não aparece no catálogo. Para publicar, adicione a capa e pelo menos um material em um módulo."}</p>
                    <p className="mt-3 text-sm text-slate-400">{materiais} materiais adicionados</p>
                    <button onClick={() => void executar("publicar")} disabled={ocupado || curso.cur_publicado || !curso.cur_capa_url || materiais === 0} className="mt-5 min-h-11 rounded-xl bg-emerald-600 px-5 py-3 font-semibold disabled:opacity-50">{ocupado ? "Salvando..." : "Publicar curso"}</button>
                </section>
            </>}
        </main></div>;
}
