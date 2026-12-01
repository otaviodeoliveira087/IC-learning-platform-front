import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, BookOpen, Search } from "lucide-react";
import { GetCursos } from "../service/cursoService";
import NavBar from "../components/NavBar";
import CourseCover from "../components/CourseCover";

interface Course {
    cur_id: number;
    cur_titulo: string;
    cur_descricao: string;
    cur_capa_url: string;
}

export default function Cursos() {
    const [searchParams] = useSearchParams();
    return <ConteudoCursos key={searchParams.toString()} buscaInicial={searchParams.get("search") || ""} />;
}

function ConteudoCursos({ buscaInicial }: { buscaInicial: string }) {
    const navigate = useNavigate();
    const [cursos, setCursos] = useState<Course[]>([]);
    const [estado, setEstado] = useState<"carregando" | "pronto" | "erro">("carregando");
    const [tentativa, setTentativa] = useState(0);
    const [query, setQuery] = useState(buscaInicial);
    const termo = query.trim().toLocaleLowerCase("pt-BR");
    const autenticado = Boolean(localStorage.getItem("user"));
    const cursosFiltrados = cursos.filter((curso) =>
        curso.cur_titulo.toLocaleLowerCase("pt-BR").includes(termo)
        || curso.cur_descricao.toLocaleLowerCase("pt-BR").includes(termo)
    );

    useEffect(() => {
        let ativo = true;
        async function fetchCursos() {
            setEstado("carregando");
            try {
                const data = await GetCursos();
                if (ativo) {
                    setCursos(data);
                    setEstado("pronto");
                }
            } catch {
                if (ativo) setEstado("erro");
            }
        }
        void fetchCursos();
        return () => { ativo = false; };
    }, [tentativa]);

    function handleSearch(event: React.FormEvent) {
        event.preventDefault();
        navigate(termo ? `/cursos?search=${encodeURIComponent(query.trim())}` : "/cursos", { replace: true });
    }

    function limparBusca() {
        setQuery("");
        if (buscaInicial) navigate("/cursos", { replace: true });
    }

    return (
        <div className="min-h-screen bg-gray-950 text-white">
            <NavBar />
            <main>
                <header className="border-b border-slate-800 bg-slate-900">
                    <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12 lg:py-16">
                        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">Catálogo de cursos</p>
                        <h1 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">Encontre seu próximo aprendizado</h1>
                        <p className="mt-4 max-w-xl leading-relaxed text-slate-300">Explore os cursos disponíveis e escolha por onde começar.</p>
                        <form onSubmit={handleSearch} role="search" className="mt-7 max-w-2xl">
                            <label htmlFor="busca-cursos" className="sr-only">Pesquisar por título ou descrição</label>
                            <div className="flex items-center gap-2 rounded-2xl border border-slate-600 bg-gray-950 p-2 focus-within:border-blue-400 sm:gap-3">
                                <Search className="ml-2 hidden shrink-0 text-slate-400 sm:block" size={20} aria-hidden="true" />
                                <input id="busca-cursos" type="search" placeholder="O que você quer aprender?" value={query}
                                    onChange={(event) => setQuery(event.target.value)}
                                    className="min-w-0 flex-1 rounded-lg bg-transparent px-2 py-3 text-base placeholder:text-slate-400" />
                                <button type="submit" className="min-h-11 shrink-0 rounded-xl bg-blue-600 px-4 py-3 font-semibold transition-colors hover:bg-blue-500 sm:px-6">Buscar</button>
                            </div>
                        </form>
                    </div>
                </header>
                <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10" aria-labelledby="titulo-lista-cursos">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-5">
                        <div>
                            <h2 id="titulo-lista-cursos" className="text-xl font-semibold">{termo ? "Resultados da busca" : "Cursos disponíveis"}</h2>
                            <p className="mt-1 text-sm text-slate-400" role="status">
                                {estado === "pronto" ? `${cursosFiltrados.length} ${cursosFiltrados.length === 1 ? "curso encontrado" : "cursos encontrados"}` : estado === "erro" ? "Catálogo indisponível no momento" : "Buscando cursos…"}
                            </p>
                        </div>
                        {termo && <button type="button" onClick={limparBusca} className="min-h-11 rounded-xl border border-slate-600 px-4 py-2 text-sm font-semibold hover:bg-slate-800">Limpar busca</button>}
                    </div>
                    {estado === "carregando" ? (
                        <p className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-300" role="status">Carregando cursos...</p>
                    ) : estado === "erro" ? (
                        <div className="rounded-2xl border border-red-900/70 bg-slate-900 px-5 py-12 text-center" role="alert">
                            <h3 className="text-xl font-semibold">Não foi possível carregar os cursos</h3>
                            <p className="mt-3 text-slate-300">Confira sua conexão e tente novamente.</p>
                            <button type="button" onClick={() => setTentativa((atual) => atual + 1)} className="mt-6 min-h-11 rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500">Tentar novamente</button>
                        </div>
                    ) : cursosFiltrados.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 px-5 py-14 text-center">
                            <BookOpen size={32} className="mx-auto mb-4 text-blue-300" aria-hidden="true" />
                            <h3 className="text-xl font-semibold">{cursos.length === 0 ? "Ainda não há cursos publicados" : "Nenhum curso encontrado"}</h3>
                            <p className="mt-3 text-slate-300">{cursos.length === 0 ? "Volte em breve para conferir as novidades." : "Tente outro título ou uma palavra da descrição."}</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {cursosFiltrados.map((curso) => (
                                <Link key={curso.cur_id} to={autenticado ? `/detalhe-curso?id=${curso.cur_id}` : "/login"}
                                    state={autenticado ? undefined : { message: "Entre na sua conta para acessar os detalhes do curso." }}
                                    aria-labelledby={`curso-${curso.cur_id}`}
                                    className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900 transition-colors hover:border-blue-400">
                                    <CourseCover src={curso.cur_capa_url} title={curso.cur_titulo} />
                                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">Curso online</p>
                                        <h3 id={`curso-${curso.cur_id}`} className="mt-3 break-words text-xl font-semibold leading-snug">{curso.cur_titulo}</h3>
                                        <p className="mt-3 line-clamp-3 break-words text-sm leading-relaxed text-slate-300">{curso.cur_descricao}</p>
                                        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
                                            <span className="text-sm font-medium text-emerald-300">Gratuito</span>
                                            <span className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold group-hover:bg-blue-500">Ver curso <ArrowRight size={16} aria-hidden="true" /></span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}
