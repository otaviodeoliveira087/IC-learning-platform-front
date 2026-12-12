import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import NavBar from "../components/NavBar";

import { GetCursosPorUsuario } from "../service/cursoService";
import { GetModuloByCurso } from "../service/moduloService";
import { CreateAvaliacao } from "../service/avaliacaoService";

interface Curso {
    cur_id: number;
    cur_titulo: string;
}

interface Modulo {
    mod_id: number;
    mod_titulo: string;
}

interface Alternativa {
    texto: string;
    correta: boolean;
}

interface Questao {
    texto: string;
    alternativas: Alternativa[];
}

export default function CriarAvaliacao() {

    const navigate = useNavigate();

    const [cursos, setCursos] = useState<Curso[]>([]);
    const [modulos, setModulos] = useState<Modulo[]>([]);
    const [loadingCursos, setLoadingCursos] = useState(true);
    const [loadingModulos, setLoadingModulos] = useState(false);
    const [erroCursos, setErroCursos] = useState<string | null>(null);
    const [erroModulos, setErroModulos] = useState<string | null>(null);
    const [erroFormulario, setErroFormulario] = useState<string | null>(null);
    const [salvando, setSalvando] = useState(false);
    const buscaCursos = useRef(0);
    const buscaModulos = useRef(0);

    const [form, setForm] = useState({
        curso_id: "",
        mod_id: "",
        ava_titulo: "",
        ava_tipo: "QUIZ",
        ava_tempo_limite: "",
        ava_questoes_por_tentativa: "5",
        proctoring: false
    });

    const [questoes, setQuestoes] = useState<Questao[]>(
        Array.from({ length: 10 }, () => ({
            texto: "",
            alternativas: [
                { texto: "", correta: true },
                { texto: "", correta: false },
                { texto: "", correta: false },
                { texto: "", correta: false }
            ]
        }))
    );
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

        const { name, value } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: value,
            ...(name === "curso_id"
                ? { mod_id: "" }
                : {})
        }));
        if (name === "curso_id") {
            buscaModulos.current += 1;
            setModulos([]);
            setErroModulos(null);
            setLoadingModulos(false);
            if (value) void carregarModulos(Number(value));
        }
    }

    function alterarQuestao(
        indice: number,
        texto: string
    ) {

        const copia = [...questoes];

        copia[indice].texto = texto;

        setQuestoes(copia);
    }

    function alterarAlternativa(
        questao: number,
        alternativa: number,
        valor: string
    ) {

        const copia = [...questoes];

        copia[questao]
            .alternativas[alternativa]
            .texto = valor;

        setQuestoes(copia);
    }

    function definirCorreta(
        questao: number,
        alternativa: number
    ) {

        const copia = [...questoes];

        copia[questao].alternativas =
            copia[questao].alternativas.map((a, index) => ({
                ...a,
                correta: index === alternativa
            }));

        setQuestoes(copia);
    }

    function ajustarBanco(total: number) {
        if (!Number.isSafeInteger(total) || total < 2 || total > 400) return;
        if (total < questoes.length && questoes.slice(total).some(q => q.texto.trim() || q.alternativas.some(a => a.texto.trim()))) {
            setErroFormulario("Não é possível reduzir o banco e apagar questões preenchidas.");
            return;
        }
        setQuestoes(atuais => Array.from({ length: total }, (_, i) => atuais[i] ?? {
            texto: "", alternativas: Array.from({ length: 4 }, (_, j) => ({ texto: "", correta: j === 0 }))
        }));
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setErroFormulario(null);

        // Validar dados principais
        if (!form.curso_id || !form.mod_id) {
            setErroFormulario("Selecione um curso e um módulo.");
            return;
        }

        if (!form.ava_titulo.trim()) {
            setErroFormulario("Informe o título da avaliação.");
            return;
        }

        if (!Number.isSafeInteger(Number(form.ava_tempo_limite)) || Number(form.ava_tempo_limite) < 1) {
            setErroFormulario("Informe um tempo limite em minutos inteiros, maior que zero.");
            return;
        }

        // Identificar questões preenchidas
        const questoesPreenchidas = questoes.filter(q =>
            q.texto.trim() !== "" ||
            q.alternativas.some(a => a.texto.trim() !== "")
        );

        const quantidade = Number(form.ava_questoes_por_tentativa);
        if (!Number.isSafeInteger(quantidade) || quantidade < 1 || quantidade > 100 || questoesPreenchidas.length < quantidade * 2) {
            setErroFormulario("Preencha um banco com pelo menos o dobro da quantidade de questões por prova. Exemplo: 10 no banco e 5 por tentativa.");
            return;
        }
        if (questoesPreenchidas.length !== questoes.length) {
            setErroFormulario("Preencha todas as questões do banco ou ajuste sua quantidade antes de enviar.");
            return;
        }

        // Validar questões
        for (let i = 0; i < questoesPreenchidas.length; i++) {
            const questao = questoesPreenchidas[i];

            if (!questao.texto.trim()) {
                setErroFormulario(`A questão ${i + 1} não possui enunciado.`);
                return;
            }

            if (questao.alternativas.some(a => !a.texto.trim())) {
                setErroFormulario(`Preencha todas as alternativas da questão ${i + 1}.`);
                return;
            }

            const corretas = questao.alternativas.filter(a => a.correta);

            if (corretas.length !== 1) {
                setErroFormulario(`A questão ${i + 1} precisa ter exatamente uma alternativa correta.`);
                return;
            }
        }

        // Montar objeto para envio
        const dados = {
            ava_titulo: form.ava_titulo.trim(),
            ava_tipo: form.ava_tipo,
            ava_tempo_limite: Number(form.ava_tempo_limite),
            ava_questoes_por_tentativa: quantidade,
            proctoring: form.proctoring,
            mod_id: Number(form.mod_id),
            questoes: questoesPreenchidas
        };

        try {
            setSalvando(true);
            await CreateAvaliacao(dados);

            navigate(`/preparar-curso?id=${form.curso_id}`);

        } catch (error: unknown) {
            const mensagem = axios.isAxiosError(error) ? error.response?.data?.message : null;
            setErroFormulario(typeof mensagem === "string" ? mensagem :
                Array.isArray(mensagem) ? mensagem.join(" ") : "Não foi possível criar a avaliação. Tente novamente.");
        } finally {
            setSalvando(false);
        }
    }

    return (

        <div className="min-h-screen bg-gray-950 text-white">

            <NavBar />

            <div className="max-w-5xl mx-auto py-8 px-4 sm:py-10 sm:px-6">

                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 sm:p-8">

                    <h1 className="text-3xl font-bold mb-8">

                        Nova Avaliação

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
                        <p role="status" className="mb-5 text-gray-300">Você ainda não tem cursos disponíveis para criar uma avaliação.</p>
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
                        <p role="status" className="mb-5 text-gray-300">Este curso ainda não tem módulos. Crie um módulo antes de adicionar uma avaliação.</p>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-6"
                    >

                        <div>
                            <label htmlFor="criaravaliacao-curso_id" className="block mb-2 text-gray-400">
                                Curso
                            </label>
                            <select id="criaravaliacao-curso_id"
                                name="curso_id"
                                value={form.curso_id}
                                onChange={handleChange}
                                disabled={loadingCursos || !!erroCursos || cursos.length === 0 || salvando}
                                className="w-full p-4 rounded-xl bg-gray-800"
                            >
                                <option value="">
                                    {loadingCursos ? "Carregando cursos..." : "Selecione um curso"}
                                </option>
                                {cursos.map(c => (
                                    <option
                                        key={c.cur_id}
                                        value={c.cur_id}
                                    >
                                        {c.cur_titulo}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="criaravaliacao-mod_id" className="block mb-2 text-gray-400">
                                Módulo
                            </label>
                            <select id="criaravaliacao-mod_id"
                                name="mod_id"
                                value={form.mod_id}
                                onChange={handleChange}
                                disabled={!form.curso_id || loadingModulos || !!erroModulos || modulos.length === 0 || salvando}
                                className="w-full p-4 rounded-xl bg-gray-800"
                            >
                                <option value="">
                                    {loadingModulos
                                        ? "Carregando..."
                                        : "Selecione um módulo"}
                                </option>

                                {modulos.map(m => (
                                    <option
                                        key={m.mod_id}
                                        value={m.mod_id}
                                    >
                                        {m.mod_titulo}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="criaravaliacao-ava_titulo" className="block mb-2 text-gray-400">
                                Título da avaliação
                            </label>
                            <input id="criaravaliacao-ava_titulo"
                                name="ava_titulo"
                                value={form.ava_titulo}
                                onChange={handleChange}
                                placeholder="Título da avaliação"
                                className="w-full p-4 rounded-xl bg-gray-800"
                            />
                        </div>

                        <div>
                            <label htmlFor="criaravaliacao-ava_tempo_limite" className="block mb-2 text-gray-400">
                                Tempo por questão (em minutos)
                            </label>
                            <input id="criaravaliacao-ava_tempo_limite"
                                name="ava_tempo_limite"
                                type="number"
                                min={1}
                                step={1}
                                value={form.ava_tempo_limite}
                                onChange={handleChange}
                                placeholder="Tempo limite questões (minutos)"
                                className="w-full p-4 rounded-xl bg-gray-800"
                            />
                        </div>

                        <fieldset className="rounded-xl border border-blue-800 bg-blue-950/30 p-4">
                            <legend className="px-2 font-semibold">Banco de questões e sorteio</legend>
                            <p className="mb-5 text-sm leading-relaxed text-slate-300">As duas primeiras provas usam questões diferentes. Após duas reprovações, o aluno revê os materiais do módulo para liberar a terceira, sorteada entre todas as questões. A quarta continua dependendo de autorização.</p>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div><label htmlFor="questoes-prova" className="mb-2 block">Questões por prova</label>
                                    <input id="questoes-prova" name="ava_questoes_por_tentativa" type="number" min={1} max={100} required value={form.ava_questoes_por_tentativa} onChange={handleChange} className="w-full rounded-xl bg-gray-950 p-3" /></div>
                                <div><label htmlFor="questoes-banco" className="mb-2 block">Questões no banco</label>
                                    <input id="questoes-banco" type="number" min={2} max={400} value={questoes.length} onChange={e => ajustarBanco(Number(e.target.value))} className="w-full rounded-xl bg-gray-950 p-3" /></div>
                            </div>
                            <p role="status" className="mt-4 text-sm text-blue-200">{questoes.filter(q => q.texto.trim() && q.alternativas.every(a => a.texto.trim())).length} de {questoes.length} questões preenchidas. Mínimo para esta configuração: {(Number(form.ava_questoes_por_tentativa) || 0) * 2}.</p>
                        </fieldset>

                        <div className="space-y-8">

                            {questoes.map((q, i) => (

                                <details
                                    key={i}
                                    open={i === 0}
                                    className="min-w-0 bg-gray-800 rounded-xl p-4 sm:p-6 border border-gray-700"
                                >

                                    <summary className="min-h-11 cursor-pointer font-bold mb-4">

                                        Questão {i + 1}

                                    </summary>

                                    <label htmlFor={`questao-${i}`} className="block mb-2 text-gray-400">
                                        Digite a pergunta
                                    </label>
                                    <textarea
                                        id={`questao-${i}`}
                                        value={q.texto}
                                        maxLength={1000}
                                        onChange={(e) =>
                                            alterarQuestao(
                                                i,
                                                e.target.value
                                            )
                                        }
                                        className="w-full p-3 rounded-lg bg-gray-900 mb-2"
                                        placeholder="Digite a pergunta..."
                                    />

                                    <div className="text-right text-sm text-gray-500 mb-4">
                                        {q.texto.length}/1000 caracteres
                                    </div>

                                    {q.alternativas.map((a, j) => (

                                        <div
                                            key={j}
                                            className="flex gap-3 items-center mb-3"
                                        >

                                            <input
                                                type="radio"
                                                name={`correta-questao-${i}`}
                                                aria-label={`Marcar alternativa ${String.fromCharCode(65 + j)} como correta na questão ${i + 1}`}
                                                className="h-5 w-5 shrink-0 accent-blue-500"
                                                checked={a.correta}
                                                onChange={() =>
                                                    definirCorreta(i, j)
                                                }
                                            />

                                            <input
                                                type="text"
                                                aria-label={`Alternativa ${String.fromCharCode(65 + j)} da questão ${i + 1}`}
                                                value={a.texto}
                                                onChange={(e) =>
                                                    alterarAlternativa(
                                                        i,
                                                        j,
                                                        e.target.value
                                                    )
                                                }
                                                placeholder={`Alternativa ${String.fromCharCode(65 + j)}`}
                                                className="min-w-0 w-full flex-1 p-3 rounded-lg bg-gray-900"
                                            />

                                        </div>

                                    ))}

                                </details>

                            ))}

                        </div>

                        {erroFormulario && <p role="alert" className="rounded-xl border border-red-800 bg-red-900/20 p-4">{erroFormulario}</p>}

                        <button
                            type="submit"
                            disabled={loadingCursos || !!erroCursos || !form.curso_id || loadingModulos || !!erroModulos || modulos.length === 0 || salvando}
                            className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 py-4 rounded-xl font-semibold"
                        >

                            {salvando ? "Criando..." : "Criar Avaliação"}

                        </button>

                    </form>

                </div>

            </div>

        </div>

    );

}
