import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import CourseCover from "../components/CourseCover";
import axios from "axios";
import NavBar from "../components/NavBar";
import api from "../service/api";

type Usuario = {
    id: number;
    nome: string;
    email: string;
};

type Curso = {
    id: number;
    titulo: string;
    descricao: string;
    capa: string;
    progresso: number;
    moduloAtual: string;
};

export default function AreaCandidato() {
    const navigate = useNavigate();
    const location = useLocation();
    const mensagemMatricula = typeof location.state?.message === "string" ? location.state.message : null;

    const [user, setUser] =
        useState<Usuario | null>(null);

    const [cursos, setCursos] =
        useState<Curso[]>([]);

    const [loading, setLoading] =
        useState(true);
    const [erro, setErro] = useState<string | null>(null);
    const [sessaoExpirada, setSessaoExpirada] = useState(false);
    const [tentativasDeBusca, setTentativasDeBusca] = useState(0);

    useEffect(() => {
        let ativo = true;

        async function carregarDados() {
            setLoading(true);
            setErro(null);
            setSessaoExpirada(false);
            try {
                const { data } = await api.get("/area-candidato/me");
                if (typeof data?.usuario?.nome !== "string"
                    || typeof data.usuario.email !== "string"
                    || !Array.isArray(data.cursos)) {
                    throw new Error("Resposta incompleta da área do aluno");
                }

                if (ativo) {
                    setUser(data.usuario);
                    setCursos(data.cursos);
                }

            } catch (error) {
                if (ativo) {
                    const semAutorizacao = axios.isAxiosError(error) && error.response?.status === 401;
                    setSessaoExpirada(semAutorizacao);
                    setErro(semAutorizacao
                        ? "Sua sessão terminou. Entre novamente para ver seus cursos."
                        : "Não foi possível carregar sua área do aluno. Tente novamente.");
                }
            } finally {
                if (ativo) setLoading(false);
            }
        }

        carregarDados();
        return () => { ativo = false; };
    }, [tentativasDeBusca]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-950 text-white">
                <NavBar />
                <p className="max-w-7xl mx-auto p-6" role="status">Carregando sua área do aluno...</p>
            </div>
        );
    }

    if (erro) {
        return (
            <div className="min-h-screen bg-gray-950 text-white">
                <NavBar />
                <div className="max-w-7xl mx-auto p-6">
                    <p role="alert">{erro}</p>
                    <button
                        className="mt-4 bg-blue-600 text-white px-5 py-2 rounded-xl"
                        onClick={() => sessaoExpirada ? navigate("/login") : setTentativasDeBusca((atual) => atual + 1)}
                    >
                        {sessaoExpirada ? "Entrar" : "Tentar novamente"}
                    </button>
                </div>
            </div>
        );
    }

    const concluidos = cursos.filter((curso) => curso.progresso >= 100).length;

    return (
        <div className="min-h-screen bg-gray-950 text-white">
            <NavBar />
            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
                {mensagemMatricula && <p role="status" className="mb-6 rounded-2xl border border-emerald-800 bg-emerald-900/20 p-4 text-emerald-200">{mensagemMatricula}</p>}
                <header className="flex flex-col gap-6 border-b border-slate-800 pb-8 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0">
                        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">Meu aprendizado</p>
                        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Área do Aluno</h1>
                        <p className="mt-3 break-words text-slate-300">Bem-vindo(a), {user?.nome}.</p>
                        <p className="mt-1 break-all text-sm text-slate-400">{user?.email}</p>
                    </div>
                    <dl className="grid grid-cols-2 gap-3 lg:min-w-[360px]">
                        <div className="rounded-2xl border border-slate-700/70 bg-slate-900 p-4 sm:p-5">
                            <dt className="text-sm text-slate-300">Cursos matriculados</dt>
                            <dd className="mt-2 text-3xl font-semibold tabular-nums">{cursos.length}</dd>
                        </div>
                        <div className="rounded-2xl border border-slate-700/70 bg-slate-900 p-4 sm:p-5">
                            <dt className="text-sm text-slate-300">Cursos finalizados</dt>
                            <dd className="mt-2 text-3xl font-semibold tabular-nums text-emerald-300">{concluidos}</dd>
                        </div>
                    </dl>
                </header>
                <section className="pt-8" aria-labelledby="titulo-meu-aprendizado">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 id="titulo-meu-aprendizado" className="text-xl font-semibold">Seus cursos</h2>
                            <p className="mt-1 text-sm text-slate-400">Continue estudando ou reveja o que já concluiu.</p>
                        </div>
                        {cursos.length > 0 && <Link to="/cursos" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-600 px-4 py-2 text-sm font-semibold hover:bg-slate-800">Explorar cursos <ArrowRight size={16} aria-hidden="true" /></Link>}
                    </div>
                    {cursos.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 px-5 py-14 text-center">
                            <BookOpen size={36} className="mx-auto mb-5 text-blue-300" aria-hidden="true" />
                            <h3 className="text-xl font-semibold">Seu próximo aprendizado começa aqui</h3>
                            <p className="mx-auto mt-3 max-w-md text-slate-300">Você ainda não está matriculado em nenhum curso. Explore o catálogo e escolha por onde começar.</p>
                            <Link to="/cursos" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500">Ver cursos <ArrowRight size={18} aria-hidden="true" /></Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {cursos.map((curso) => {
                                const progresso = Math.max(0, Math.min(100, Number(curso.progresso) || 0));
                                const finalizado = progresso >= 100;
                                return (
                                    <article key={curso.id} className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900">
                                        <CourseCover src={curso.capa} title={curso.titulo} />
                                        <div className="flex flex-1 flex-col p-5 sm:p-6">
                                            <p className={`text-xs font-semibold uppercase tracking-wider ${finalizado ? "text-emerald-300" : "text-blue-300"}`}>{finalizado ? "Concluído" : "Em andamento"}</p>
                                            <h3 className="mt-3 break-words text-xl font-semibold leading-snug">{curso.titulo}</h3>
                                            <p className="mt-3 line-clamp-3 break-words text-sm leading-relaxed text-slate-300">{curso.descricao}</p>
                                            <div className="mt-auto pt-6">
                                                <div className="mb-2 flex items-center justify-between gap-2 text-sm text-slate-300">
                                                    <span>Progresso</span>
                                                    <span className="font-semibold tabular-nums text-white">{progresso.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%</span>
                                                </div>
                                                <div role="progressbar" aria-label={`Progresso em ${curso.titulo}`} aria-valuenow={progresso} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-slate-700">
                                                    <div className="h-full rounded-full bg-emerald-400" style={{ width: `${progresso}%` }} />
                                                </div>
                                                <Link to={`/detalhe-curso?id=${curso.id}`} aria-label={`${finalizado ? "Rever" : "Continuar"} o curso ${curso.titulo}`}
                                                    className="mt-5 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold transition-colors hover:bg-blue-500">
                                                    {finalizado ? "Rever curso" : "Continuar curso"} <ArrowRight size={17} aria-hidden="true" />
                                                </Link>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}
