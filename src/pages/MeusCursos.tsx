import { useEffect, useState } from "react";
import NavBar from "../components/NavBar";
import CourseCover from "../components/CourseCover";
import { GetCursosPorUsuario } from "../service/cursoService";
import { useLocation, useNavigate } from "react-router-dom";
import { buscaAlunosProfessor } from "../service/matriulaService";

type Curso = {
    cur_id: number;
    cur_titulo: string;
    cur_descricao: string;
    cur_capa_url: string;
    cur_status: string;
    cur_publicado: boolean;
};

function SituacaoCurso({ status }: { status: string }) {
    const situacoes: Record<string, { texto: string; cor: string }> = {
        ATIVO: { texto: "Aprovado", cor: "border-emerald-700 bg-emerald-950/40 text-emerald-200" },
        PENDENTE: { texto: "Aguardando aprovação", cor: "border-amber-700 bg-amber-950/40 text-amber-200" },
        REJEITADO: { texto: "Não aprovado", cor: "border-red-800 bg-red-950/40 text-red-200" },
    };
    const situacao = situacoes[status] ?? { texto: "Situação indisponível", cor: "border-gray-600 text-gray-300" };
    return <span className={`mb-3 inline-block rounded-full border px-3 py-1 text-xs font-medium ${situacao.cor}`}>{situacao.texto}</span>;
}

export default function MeusCursos() {
    const location = useLocation();
    const mensagemSucesso = typeof location.state?.message === "string" ? location.state.message : null;

    const navigate =
        useNavigate();

    const [cursos, setCursos] =
        useState<Curso[]>([]);

    const [totalMatriculas, setTotalMatriculas] = useState<number | null>(null);
    const [erroCursos, setErroCursos] = useState(false);
    const [erroMatriculas, setErroMatriculas] = useState(false);

    const [loading, setLoading] =
        useState(true);

    const [search, setSearch] =
        useState("");

    async function carregarCursos() {
        setLoading(true);
        setErroCursos(false);
        try {

            const data =
                await GetCursosPorUsuario();

            setCursos(data);

        } catch {
            setErroCursos(true);
        } finally {
            setLoading(false);
        }
    }

    async function carregarAlunos() {
        setErroMatriculas(false);
        try {

            const data = await buscaAlunosProfessor();

            setTotalMatriculas(data.totalAlunos);

        } catch {
            setTotalMatriculas(null);
            setErroMatriculas(true);
        }
    }

    useEffect(() => {
        let ativo = true;
        void GetCursosPorUsuario()
            .then(data => { if (ativo) setCursos(data); })
            .catch(() => { if (ativo) setErroCursos(true); })
            .finally(() => { if (ativo) setLoading(false); });
        void buscaAlunosProfessor()
            .then(data => { if (ativo) setTotalMatriculas(data.totalAlunos); })
            .catch(() => { if (ativo) setErroMatriculas(true); });
        return () => { ativo = false; };
    }, []);

    const cursosFiltrados =
        cursos.filter(curso =>
            curso.cur_titulo
                .toLowerCase()
                .includes(
                    search.toLowerCase()
                )
        );

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
                Carregando...
            </div>
        );
    }

    if (erroCursos) {
        return (
            <div className="min-h-screen bg-gray-950 text-white">
                <NavBar />
                <div className="max-w-7xl mx-auto p-6">
                    <p role="alert">Não foi possível carregar seus cursos.</p>
                    <button
                        className="mt-4 bg-blue-600 px-5 py-2 rounded-xl"
                        onClick={() => void carregarCursos()}
                    >
                        Tentar novamente
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-950 text-white">

            <NavBar />

            <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6">

                {mensagemSucesso && <p role="status" className="mb-6 rounded-xl border border-emerald-700 bg-emerald-950/40 p-4 text-emerald-200">{mensagemSucesso}</p>}
                {/* Header */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 sm:p-8 mb-8">

                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">

                        <div>

                            <h1 className="text-3xl font-bold flex items-center gap-3">
                                <i className="bi bi-journal-bookmark-fill"></i>
                                Meus Cursos
                            </h1>

                            <p className="text-gray-400 mt-2">
                                Gerencie os cursos
                                criados por você
                            </p>

                        </div>

                        <button
                            onClick={() =>
                                navigate(
                                    "/criar-curso"
                                )
                            }
                            className="bg-blue-600 hover:bg-blue-700 transition px-5 py-3 rounded-xl font-semibold"
                        >
                            <i className="bi bi-plus-lg mr-2"></i>
                            Novo Curso
                        </button>

                    </div>
                </div>

                {/* Cards */}
                <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-8">

                    <div className="bg-gray-900 p-4 sm:p-6 rounded-2xl border border-gray-800">

                        <h2 className="text-gray-400 text-sm">
                            Total de Cursos
                        </h2>

                        <p className="text-3xl font-bold mt-2">
                            {cursos.length}
                        </p>

                    </div>

                    <div className="bg-gray-900 p-4 sm:p-6 rounded-2xl border border-gray-800">

                        <h2 className="text-gray-400 text-sm">
                            Total de Matrículas
                        </h2>

                        <p className="text-3xl font-bold mt-2">
                            {totalMatriculas ?? "—"}
                        </p>
                        {erroMatriculas && (
                            <button
                                className="mt-2 text-sm text-blue-400 underline"
                                onClick={() => void carregarAlunos()}
                            >
                                Falha ao contar matrículas. Tentar novamente
                            </button>
                        )}

                    </div>

                </div>

                {/* Busca */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 mb-8">

                    <div className="relative">

                        <i className="bi bi-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>

                        <input
                            type="text"
                            placeholder="Buscar curso..."
                            aria-label="Buscar entre meus cursos"
                            value={search}
                            onChange={(e) =>
                                setSearch(
                                    e.target.value
                                )
                            }
                            className="w-full bg-gray-950 border border-gray-800 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-blue-500 transition"
                        />

                    </div>
                </div>

                {/* Empty state */}
                {cursosFiltrados.length === 0 ? (

                    <div className="bg-gray-900 border border-gray-800 rounded-2xl px-5 py-12 text-center">

                        <i className="bi bi-journal-x text-6xl text-gray-600"></i>

                        <h2 className="text-2xl font-bold mt-5">
                            {cursos.length === 0 ? "Você ainda não tem cursos" : "Nenhum resultado para sua busca"}
                        </h2>

                        <p className="text-gray-400 mt-2">
                            {cursos.length === 0 ? "Use Novo Curso para enviar sua primeira proposta." : "Tente buscar por outro título."}
                        </p>

                    </div>

                ) : (

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

                        {cursosFiltrados.map(
                            (curso) => (

                                <div
                                    key={
                                        curso.cur_id
                                    }
                                    className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden hover:border-gray-700 transition shadow"
                                >

                                    <CourseCover src={curso.cur_capa_url} title={curso.cur_titulo} />

                                    <div className="min-w-0 p-5">
                                        <SituacaoCurso status={curso.cur_status} />
                                        {curso.cur_status === "ATIVO" && <p className="mb-3 text-sm text-slate-300">{curso.cur_publicado ? "Publicado no catálogo" : "Em preparação • ainda não publicado"}</p>}

                                        <h2 className="break-words text-xl font-bold">
                                            {
                                                curso.cur_titulo
                                            }
                                        </h2>

                                        <p className="text-gray-400 mt-2 text-sm line-clamp-3">
                                            {
                                                curso.cur_descricao
                                            }
                                        </p>

                                        {curso.cur_status !== "ATIVO" && <p className="mt-3 text-sm text-gray-400">Este curso ainda não aparece no catálogo.</p>}
                                        <div className="flex gap-3 mt-5">

                                            <button
                                                className="flex-1 bg-blue-600 hover:bg-blue-700 transition py-2 rounded-xl font-medium"
                                                onClick={() =>
                                                    navigate(
                                                        `/preparar-curso?id=${curso.cur_id}`
                                                    )
                                                }
                                            >
                                                Ver proposta / preparar
                                            </button>


                                        </div>

                                    </div>
                                </div>
                            )
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
