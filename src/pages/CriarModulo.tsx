import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import NavBar from "../components/NavBar";

import { CreateModulo } from "../service/moduloService";
import { GetCursosPorUsuario } from "../service/cursoService";

interface Curso {
    cur_id: number;
    cur_titulo: string;
}

export default function CriarModulo() {

    const navigate = useNavigate();

    const [cursos, setCursos] = useState<Curso[]>([]);
    const [carregandoCursos, setCarregandoCursos] = useState(true);
    const [erroCursos, setErroCursos] = useState<string | null>(null);
    const [erroCriacao, setErroCriacao] = useState<string | null>(null);
    const [salvando, setSalvando] = useState(false);
    const buscaAtual = useRef(0);

    const [form, setForm] = useState({
        mod_titulo: "",
        mod_descricao: "",
        cur_id: "",
    });

    async function carregarCursos() {
        const busca = ++buscaAtual.current;
        try {
            setCarregandoCursos(true);
            setErroCursos(null);
            const data = await GetCursosPorUsuario();
            if (busca === buscaAtual.current) setCursos(data.filter((c: { cur_status: string }) => c.cur_status === "ATIVO"));
        } catch (error) {
            const mensagem = axios.isAxiosError(error) ? error.response?.data?.message : null;
            if (busca === buscaAtual.current) {
                setErroCursos(typeof mensagem === "string" ? mensagem : "Não foi possível carregar seus cursos.");
            }
        } finally {
            if (busca === buscaAtual.current) setCarregandoCursos(false);
        }
    }

    useEffect(() => {
        const busca = ++buscaAtual.current;
        void GetCursosPorUsuario()
            .then(data => { if (busca === buscaAtual.current) setCursos(data.filter((c: { cur_status: string }) => c.cur_status === "ATIVO")); })
            .catch(error => {
                const mensagem = axios.isAxiosError(error) ? error.response?.data?.message : null;
                if (busca === buscaAtual.current) {
                    setErroCursos(typeof mensagem === "string" ? mensagem : "Não foi possível carregar seus cursos.");
                }
            })
            .finally(() => { if (busca === buscaAtual.current) setCarregandoCursos(false); });
        return () => { buscaAtual.current += 1; };
    }, []);

    function handleChange(
        e: React.ChangeEvent<
            HTMLInputElement |
            HTMLTextAreaElement |
            HTMLSelectElement
        >
    ) {

        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    }

    async function handleSubmit(
        e: React.FormEvent<HTMLFormElement>
    ) {

        e.preventDefault();

        if (!form.cur_id) {
            setErroCriacao("Selecione um curso.");
            return;
        }

        try {

            setSalvando(true);
            setErroCriacao(null);

            await CreateModulo(
                form.mod_titulo,
                form.mod_descricao,
                Number(form.cur_id)
            );

            navigate(`/preparar-curso?id=${form.cur_id}`);

        } catch (error) {
            const mensagem = axios.isAxiosError(error) ? error.response?.data?.message : null;
            setErroCriacao(typeof mensagem === "string" ? mensagem : "Não foi possível criar o módulo. Tente novamente.");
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
                        Criar Módulo
                    </h1>

                    {erroCursos && (
                        <div role="alert" className="mb-5 rounded-xl border border-red-800 bg-red-900/20 p-4">
                            <p>{erroCursos}</p>
                            <button type="button" onClick={carregarCursos} className="mt-3 rounded-lg bg-blue-600 px-4 py-2 font-semibold">
                                Tentar novamente
                            </button>
                        </div>
                    )}
                    {!carregandoCursos && !erroCursos && cursos.length === 0 && (
                        <p role="status" className="mb-5 text-gray-300">Você ainda não tem cursos disponíveis para criar um módulo.</p>
                    )}
                    {erroCriacao && <p role="alert" className="mb-5 rounded-xl border border-red-800 bg-red-900/20 p-4">{erroCriacao}</p>}

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >

                        {/* Curso */}
                        <div>

                            <label htmlFor="criarmodulo-cur_id" className="block mb-2 text-gray-400">
                                Curso
                            </label>

                            <select id="criarmodulo-cur_id"
                                name="cur_id"
                                value={form.cur_id}
                                onChange={handleChange}
                                disabled={carregandoCursos || !!erroCursos || cursos.length === 0 || salvando}
                                className="w-full p-4 rounded-xl bg-gray-800 outline-none border border-gray-700"
                                required
                            >
                                <option value="">
                                    {carregandoCursos ? "Carregando cursos..." : "Selecione um curso"}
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

                        {/* Título */}
                        <div>

                            <label htmlFor="criarmodulo-mod_titulo" className="block mb-2 text-gray-400">
                                Título do módulo
                            </label>

                            <input id="criarmodulo-mod_titulo"
                                type="text"
                                name="mod_titulo"
                                value={form.mod_titulo}
                                onChange={handleChange}
                                className="w-full p-4 rounded-xl bg-gray-800 outline-none border border-gray-700"
                                required
                            />
                        </div>

                        {/* Descrição */}
                        <div>

                            <label htmlFor="criarmodulo-mod_descricao" className="block mb-2 text-gray-400">
                                Descrição
                            </label>

                            <textarea id="criarmodulo-mod_descricao"
                                name="mod_descricao"
                                value={form.mod_descricao}
                                onChange={handleChange}
                                className="w-full p-4 rounded-xl bg-gray-800 outline-none border border-gray-700 min-h-[120px]"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={carregandoCursos || !!erroCursos || cursos.length === 0 || salvando}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 transition py-4 rounded-xl font-semibold"
                        >
                            {salvando ? "Criando..." : "Criar módulo"}
                        </button>

                    </form>
                </div>
            </div>
        </div>
    );
}
