import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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

    return (
        <div className="min-h-screen bg-gray-950 text-white">

            <NavBar />

            <div className="max-w-7xl mx-auto p-6">

                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
                    <h1 className="text-3xl font-bold">
                        <i className="bi bi-person-lines-fill"></i> Área do Aluno
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Bem-vindo(a),{" "}
                        {user?.nome}
                    </p>

                    <p className="text-sm text-gray-400">
                        {user?.email}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6 mb-8">

                    <div className="bg-gray-900 p-6 rounded-2xl shadow">
                        <h2 className="text-gray-500 text-sm">
                            Cursos Matriculados
                        </h2>

                        <p className="text-3xl font-bold mt-2">
                            {cursos.length}
                        </p>
                    </div>

                    {/* <div className="bg-gray-900 p-6 rounded-2xl shadow">
                        <h2 className="text-gray-500 text-sm">
                            Progresso Médio
                        </h2>

                        <p className="text-3xl font-bold mt-2">
                            {cursos.length > 0
                                ? Math.round(
                                    cursos.reduce(
                                        (
                                            acc,
                                            curso
                                        ) =>
                                            acc +
                                            curso.progresso,
                                        0
                                    ) /
                                    cursos.length
                                )
                                : 0}
                            %
                        </p>
                    </div> */}

                    <div className="bg-gray-900 p-6 rounded-2xl shadow">
                        <h2 className="text-gray-500 text-sm">
                            Cursos Finalizados
                        </h2>

                        <p className="text-3xl font-bold mt-2">
                            {
                                cursos.filter(
                                    (
                                        curso
                                    ) =>
                                        curso.progresso >=
                                        100
                                ).length
                            }
                        </p>
                    </div>
                </div>

                {cursos.length === 0 && (
                    <div className="p-6">
                        <p>Você ainda não está matriculado em nenhum curso.</p>
                        <button
                            className="mt-4 bg-blue-600 text-white px-5 py-2 rounded-xl"
                            onClick={() => navigate("/cursos")}
                        >
                            Ver cursos
                        </button>
                    </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {cursos.map(
                        (curso) => (
                            <div
                                key={
                                    curso.id
                                }
                                className="bg-gray-900 rounded-2xl overflow-hidden shadow"
                            >
                                <img
                                    src={
                                        curso.capa
                                    }
                                    alt={
                                        curso.titulo
                                    }
                                    className="w-full h-48 object-cover"
                                />

                                <div className="p-5">
                                    <h3 className="font-bold text-xl">
                                        {
                                            curso.titulo
                                        }
                                    </h3>

                                    <p className="text-gray-500 text-sm mt-2">
                                        {
                                            curso.descricao
                                        }
                                    </p>

                                    <div className="mt-4">
                                        <div className="flex justify-between text-sm mb-1">
                                            <span>
                                                Progresso
                                            </span>

                                            <span>
                                                {
                                                    curso.progresso
                                                }
                                                %
                                            </span>
                                        </div>

                                        <div className="w-full bg-gray-200 rounded-full h-3">
                                            <div
                                                className="bg-green-500 h-3 rounded-full"
                                                style={{
                                                    width: `${curso.progresso}%`
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <button
                                        className="w-full mt-5 bg-blue-600 text-white py-2 rounded-xl"
                                        onClick={() =>
                                            navigate(
                                                `/detalhe-curso?id=${curso.id}`
                                            )
                                        }
                                    >
                                        Continuar
                                        Curso
                                    </button>
                                </div>
                            </div>
                        )
                    )}
                </div>
            </div>
        </div>
    );
}
