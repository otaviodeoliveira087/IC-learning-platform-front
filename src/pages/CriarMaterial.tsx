import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import NavBar from "../components/NavBar";

import { GetCursosPorUsuario } from "../service/cursoService";
import { GetModuloByCurso } from "../service/moduloService";
import { CreateMaterial } from "../service/materialService";

interface Curso {
    cur_id: number;
    cur_titulo: string;
}

interface Modulo {
    mod_id: number;
    mod_titulo: string;
}

export default function CriarMaterial() {

    const navigate = useNavigate();

    const [file, setFile] =
        useState<File | null>(null);

    const [cursos, setCursos] =
        useState<Curso[]>([]);

    const [modulos, setModulos] =
        useState<Modulo[]>([]);

    const [loadingCursos, setLoadingCursos] = useState(true);
    const [erroCursos, setErroCursos] = useState<string | null>(null);
    const [erroModulos, setErroModulos] = useState<string | null>(null);
    const [erroCriacao, setErroCriacao] = useState<string | null>(null);
    const [salvando, setSalvando] = useState(false);
    const buscaCursos = useRef(0);
    const buscaModulos = useRef(0);

    const [loadingModulos,
        setLoadingModulos] =
        useState(false);

    const [form, setForm] =
        useState({
            curso_id: "",
            mod_id: "",
            mat_titulo: "",
            mat_ordem: 1,
            tim_id: 1,
        });

    async function carregarCursos() {
        const busca = ++buscaCursos.current;
        try {
            setLoadingCursos(true);
            setErroCursos(null);
            const data = await GetCursosPorUsuario();
            if (busca === buscaCursos.current) setCursos(data.filter((c: { cur_status: string }) => c.cur_status === "ATIVO"));
        } catch (error) {
            const mensagem = axios.isAxiosError(error) ? error.response?.data?.message : null;
            if (busca === buscaCursos.current) {
                setErroCursos(typeof mensagem === "string" ? mensagem : "Não foi possível carregar seus cursos.");
            }
        } finally {
            if (busca === buscaCursos.current) setLoadingCursos(false);
        }
    }

    useEffect(() => {
        const busca = ++buscaCursos.current;
        void GetCursosPorUsuario()
            .then(data => { if (busca === buscaCursos.current) setCursos(data.filter((c: { cur_status: string }) => c.cur_status === "ATIVO")); })
            .catch(error => {
                const mensagem = axios.isAxiosError(error) ? error.response?.data?.message : null;
                if (busca === buscaCursos.current) {
                    setErroCursos(typeof mensagem === "string" ? mensagem : "Não foi possível carregar seus cursos.");
                }
            })
            .finally(() => { if (busca === buscaCursos.current) setLoadingCursos(false); });
        return () => { buscaCursos.current += 1; buscaModulos.current += 1; };
    }, []);

    async function carregarModulos(cursoId: number) {
        const busca = ++buscaModulos.current;
        try {
            setLoadingModulos(true);
            setErroModulos(null);
            setModulos([]);
            const data = await GetModuloByCurso(cursoId);
            if (!Array.isArray(data)) throw new Error("Resposta inválida ao buscar módulos");
            if (busca === buscaModulos.current) setModulos(data);
        } catch (error) {
            const mensagem = axios.isAxiosError(error) ? error.response?.data?.message : null;
            if (busca === buscaModulos.current) {
                setErroModulos(typeof mensagem === "string" ? mensagem : "Não foi possível carregar os módulos.");
            }
        } finally {
            if (busca === buscaModulos.current) setLoadingModulos(false);
        }
    }

    function handleChange(
        e: React.ChangeEvent<
            HTMLInputElement |
            HTMLSelectElement
        >
    ) {

        const { name, value } =
            e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,

            ...(name === "curso_id"
                ? { mod_id: "" }
                : {}),
        }));
        if (name === "curso_id") {
            buscaModulos.current += 1;
            setModulos([]);
            setErroModulos(null);
            setLoadingModulos(false);
            if (value) void carregarModulos(Number(value));
        }
    }

    function handleFile(
        e: React.ChangeEvent<HTMLInputElement>
    ) {
        setFile(e.target.files?.[0] ?? null);
    }

    async function handleSubmit(
        e: React.FormEvent
    ) {

        e.preventDefault();

        if (!file) {
            setErroCriacao("Selecione um arquivo.");
            return;
        }

        if (!form.mod_id) {
            setErroCriacao("Selecione um módulo.");
            return;
        }

        try {

            setSalvando(true);
            setErroCriacao(null);

            const formData =
                new FormData();

            formData.append(
                "mat_titulo",
                form.mat_titulo
            );

            formData.append(
                "mat_ordem",
                String(form.mat_ordem)
            );

            formData.append(
                "tim_id",
                String(form.tim_id)
            );

            formData.append(
                "mod_id",
                form.mod_id
            );

            formData.append(
                "file",
                file
            );

            await CreateMaterial(
                formData
            );

            navigate(`/preparar-curso?id=${form.curso_id}`);

        } catch (error) {
            const mensagem = axios.isAxiosError(error) ? error.response?.data?.message : null;
            setErroCriacao(typeof mensagem === "string" ? mensagem : "Não foi possível criar o material. Tente novamente.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div className="min-h-screen bg-gray-950 text-white">

            <NavBar />

            <div className="max-w-2xl mx-auto py-8 px-4 sm:py-12 sm:px-6">

                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 sm:p-8">

                    <h1 className="text-3xl font-bold mb-8">
                        Novo Material
                    </h1>

                    {erroCursos && (
                        <div role="alert" className="mb-5 rounded-xl border border-red-800 bg-red-900/20 p-4">
                            <p>{erroCursos}</p>
                            <button type="button" onClick={carregarCursos} className="mt-3 rounded-lg bg-blue-600 px-4 py-2 font-semibold">
                                Tentar novamente
                            </button>
                        </div>
                    )}
                    {!loadingCursos && !erroCursos && cursos.length === 0 && (
                        <p role="status" className="mb-5 text-gray-300">Você ainda não tem cursos disponíveis para criar um material.</p>
                    )}
                    {erroModulos && form.curso_id && (
                        <div role="alert" className="mb-5 rounded-xl border border-red-800 bg-red-900/20 p-4">
                            <p>{erroModulos}</p>
                            <button type="button" onClick={() => carregarModulos(Number(form.curso_id))} className="mt-3 rounded-lg bg-blue-600 px-4 py-2 font-semibold">
                                Tentar buscar módulos
                            </button>
                        </div>
                    )}
                    {!loadingModulos && !erroModulos && form.curso_id && modulos.length === 0 && (
                        <p role="status" className="mb-5 text-gray-300">Este curso ainda não tem módulos. Crie um módulo antes de adicionar material.</p>
                    )}
                    {erroCriacao && <p role="alert" className="mb-5 rounded-xl border border-red-800 bg-red-900/20 p-4">{erroCriacao}</p>}

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >

                        {/* CURSO */}
                        <div>
                            <label htmlFor="criarmaterial-curso_id" className="block mb-2 text-gray-400">
                                Curso
                            </label>

                            <select id="criarmaterial-curso_id"
                                name="curso_id"
                                value={form.curso_id}
                                onChange={handleChange}
                                disabled={loadingCursos || !!erroCursos || cursos.length === 0 || salvando}
                                className="min-w-0 w-full p-3 sm:p-4 rounded-xl bg-gray-800 border border-gray-700"
                                required
                            >
                                <option value="">
                                    {loadingCursos ? "Carregando cursos..." : "Selecione um curso"}
                                </option>

                                {cursos.map((curso) => (
                                    <option
                                        key={curso.cur_id}
                                        value={curso.cur_id}
                                    >
                                        {curso.cur_titulo}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* MÓDULO */}
                        <div>
                            <label htmlFor="criarmaterial-mod_id" className="block mb-2 text-gray-400">
                                Módulo
                            </label>

                            <select id="criarmaterial-mod_id"
                                name="mod_id"
                                value={form.mod_id}
                                onChange={handleChange}
                                disabled={!form.curso_id || loadingModulos || !!erroModulos || modulos.length === 0 || salvando}
                                className="w-full p-4 rounded-xl bg-gray-800 border border-gray-700 disabled:opacity-50"
                                required
                            >
                                <option value="">
                                    {loadingModulos
                                        ? "Carregando..."
                                        : "Selecione um módulo"}
                                </option>

                                {modulos.map((modulo) => (
                                    <option
                                        key={modulo.mod_id}
                                        value={modulo.mod_id}
                                    >
                                        {modulo.mod_titulo}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* TIPO */}
                        <div>
                            <label htmlFor="criarmaterial-tim_id" className="block mb-2 text-gray-400">
                                Tipo de material
                            </label>
                            <select id="criarmaterial-tim_id"
                                name="tim_id"
                                value={form.tim_id}
                                onChange={handleChange}
                                disabled={salvando}
                                className="min-w-0 w-full p-3 sm:p-4 rounded-xl bg-gray-800 border border-gray-700"
                            >
                                <option value={1}>
                                    Vídeo
                                </option>
                                <option value={2}>
                                    PDF
                                </option>
                                <option value={3}>
                                    Imagem
                                </option>
                            </select>
                        </div>

                        {/* TÍTULO */}
                        <div>
                            <label htmlFor="criarmaterial-mat_titulo" className="block mb-2 text-gray-400">
                                Título do material
                            </label>
                            <input id="criarmaterial-mat_titulo"
                                type="text"
                                name="mat_titulo"
                                placeholder="Título do material"
                                value={form.mat_titulo}
                                onChange={handleChange}
                                disabled={salvando}
                                className="min-w-0 w-full p-3 sm:p-4 rounded-xl bg-gray-800 border border-gray-700"
                                required
                            />
                        </div>

                        {/* ORDEM */}
                        <div>
                            <label htmlFor="criarmaterial-mat_ordem" className="block mb-2 text-gray-400">
                                Ordem do conteúdo
                            </label>
                            <input id="criarmaterial-mat_ordem"
                                type="number"
                                name="mat_ordem"
                                placeholder="Ordem"
                                value={form.mat_ordem}
                                onChange={handleChange}
                                disabled={salvando}
                                min={1}
                                required
                                className="min-w-0 w-full p-3 sm:p-4 rounded-xl bg-gray-800 border border-gray-700"
                            />
                        </div>



                        {/* FILE */}
                        <div>
                            <label htmlFor="material-arquivo" className="block mb-2 text-gray-400">
                                Arquivo
                            </label>
                            <input
                                id="material-arquivo"
                                type="file"
                                onChange={handleFile}
                                disabled={salvando}
                                className="min-w-0 w-full p-3 sm:p-4 rounded-xl bg-gray-800 border border-gray-700"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loadingCursos || !!erroCursos || !form.curso_id || loadingModulos || !!erroModulos || modulos.length === 0 || salvando}
                            className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 transition py-4 rounded-xl font-semibold"
                        >
                            {salvando ? "Enviando..." : "Criar Material"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
