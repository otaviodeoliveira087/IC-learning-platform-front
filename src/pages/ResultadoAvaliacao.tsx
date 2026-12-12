import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import {
    CheckCircle,
    XCircle,
    ArrowLeft,
    Trophy,
    AlertCircle
} from "lucide-react";

import { BuscarQtdTentativas, BuscarResultadoTentativa, SolicitarRevisao, IniciarProva } from "../service/avaliacaoService";



interface Resposta {

    questaoId: number;

    pergunta: string;

    alternativaSelecionada: {
        id: number;
        texto: string;
    } | null;

    alternativaCorreta: {
        id: number;
        texto: string;
    } | null;

    correta: boolean;

}


interface Resultado {
    cursoId: number;
    revisaoMateriais: { obrigatoria: boolean; liberada: boolean; total: number; concluidos: number; pendentes: number[] };

    tentativaId: number;

    avaliacao: {
        id: number;
        titulo: string;
    };

    modulo: {
        id: number;
        titulo: string;
    };

    nota: number;

    acertos: number;

    total: number;

    aprovado: boolean;

    dataInicio: string;

    dataFim: string;

    respostas: Resposta[];

    // NOVO
    solicitacaoRevisao?: {
        id: number;
        status: "PENDENTE" | "APROVADA" | "REJEITADA";
    } | null;
}


export default function ResultadoAvaliacao() {
    const { id } = useParams();
    return <ConteudoResultado key={id} id={id} />;
}

function ConteudoResultado({ id }: { id: string | undefined }) {
    const resultadoId = Number(id);
    const idValido = Number.isSafeInteger(resultadoId) && resultadoId > 0;
    const navigate = useNavigate();

    const [resultado, setResultado] =
        useState<Resultado | null>(null);

    const [solicitandoRevisao, setSolicitandoRevisao] =
        useState(false);

    const [justifiativa, setJustificativa] =
        useState("");

    const [qtdTentativas, setQtdTentativas] = useState(0);

    const [mensagemRevisao, setMensagemRevisao] =
        useState("");

    const [loading, setLoading] =
        useState(idValido);
    const [iniciandoProva, setIniciandoProva] = useState(false);
    const [erroNovaTentativa, setErroNovaTentativa] = useState<string | null>(null);
    const [carregandoTentativas, setCarregandoTentativas] = useState(true);
    const [erroTentativas, setErroTentativas] = useState(false);
    const [recarregarTentativas, setRecarregarTentativas] = useState(0);
    const [erroResultado, setErroResultado] = useState(!idValido);
    const [recarregarResultado, setRecarregarResultado] = useState(0);

    useEffect(() => {
        const verificarQtdTentativas = async () => {
            if (!resultado?.avaliacao?.id || resultado.aprovado) return;

            try {
                setCarregandoTentativas(true);
                setErroTentativas(false);

                const qtd = await BuscarQtdTentativas(
                    resultado.avaliacao.id
                );
                if (!Number.isSafeInteger(qtd) || qtd < 0) throw new Error("Contagem inválida");

                setQtdTentativas(qtd);
            } catch {
                setErroTentativas(true);
            } finally {
                setCarregandoTentativas(false);
            }
        };

        verificarQtdTentativas();
    }, [resultado, recarregarTentativas]);

    const refazerAvaliacao = async () => {

        if (!resultado) return;

        try {

            setIniciandoProva(true);
            setErroNovaTentativa(null);

            const data = await IniciarProva(
                resultado.avaliacao.id
            );
            if (!Number.isSafeInteger(data?.tentativaId) || data.tentativaId <= 0) {
                throw new Error("Identificador de tentativa inválido");
            }

            navigate(
                `/avaliacao/${data.tentativaId}`
            );

        } catch (error) {

            const mensagem = axios.isAxiosError(error) ? error.response?.data?.message : null;
            setErroNovaTentativa(typeof mensagem === "string" ? mensagem :
                "Não foi possível iniciar outra tentativa. Tente novamente.");

        } finally {

            setIniciandoProva(false);

        }
    };

    const solicitarRevisao = async () => {

        if (!resultado) return;

        try {

            setSolicitandoRevisao(true);
            setMensagemRevisao("");

            await SolicitarRevisao(resultado.tentativaId, justifiativa.trim());

            setMensagemRevisao(
                "Solicitação enviada com sucesso. Aguarde a análise do professor."
            );

            setResultado(prev =>
                prev
                    ? {
                        ...prev,
                        solicitacaoRevisao: {
                            id: 0,
                            status: "PENDENTE"
                        }
                    }
                    : prev
            );

        } catch (error) {

            const mensagem = axios.isAxiosError(error) ? error.response?.data?.message : null;
            setMensagemRevisao(typeof mensagem === "string" ? mensagem :
                "Não foi possível enviar a solicitação. Tente novamente.");

        } finally {

            setSolicitandoRevisao(false);

        }
    };


    useEffect(() => {
        if (!idValido) return;

        let ativo = true;

        const carregarResultado = async () => {

            try {

                const data =
                    await BuscarResultadoTentativa(
                        resultadoId
                    );

                if (!data?.avaliacao?.titulo || !data?.modulo?.titulo ||
                    typeof data.nota !== "number" || typeof data.acertos !== "number" ||
                    typeof data.total !== "number" || !Array.isArray(data.respostas)) {
                    throw new Error("Resultado incompleto");
                }
                if (ativo) setResultado(data);

            } catch {
                if (ativo) setErroResultado(true);

            } finally {
                if (ativo) setLoading(false);

            }

        };

        carregarResultado();
        return () => { ativo = false; };

    }, [idValido, resultadoId, recarregarResultado]);

    const tentarNovamente = () => {
        setLoading(true);
        setCarregandoTentativas(true);
        setErroResultado(false);
        setErroNovaTentativa(null);
        setMensagemRevisao("");
        setResultado(null);
        setRecarregarResultado(valor => valor + 1);
    };

    const statusRevisao = resultado?.solicitacaoRevisao?.status ?? null;

    const revisaoPendente = statusRevisao === "PENDENTE";
    const revisaoAprovada = statusRevisao === "APROVADA";
    const revisaoRejeitada = statusRevisao === "REJEITADA";


    if (loading) {

        return (
            <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">

                <p>
                    Carregando resultado...
                </p>

            </div>
        );

    }


    if (!resultado) {

        return (
            <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">

                <div className="text-center">

                    <p className="text-xl">
                        {!idValido ? "Endereço de resultado inválido." : erroResultado ? "Não foi possível carregar o resultado." : "Resultado não encontrado."}
                    </p>
                    {idValido && erroResultado && (
                        <button onClick={tentarNovamente}
                            className="mt-5 mr-3 bg-green-700 px-5 py-3 rounded-xl">
                            Tentar novamente
                        </button>
                    )}

                    <button
                        onClick={() => navigate(-2)}
                        className="mt-5 bg-blue-600 px-5 py-3 rounded-xl"
                    >
                        Voltar
                    </button>

                </div>

            </div>
        );

    }


    return (

        <div className="min-h-screen bg-gray-950 text-white">

            <div className="max-w-5xl mx-auto px-6 py-10">


                {/* VOLTAR */}

                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-gray-400 hover:text-white mb-8"
                >

                    <ArrowLeft size={20} />

                    Voltar

                </button>


                {/* CABEÇALHO */}

                <div className="mb-8">

                    <p className="text-sm text-gray-500">
                        Resultado da avaliação
                    </p>

                    <h1 className="text-3xl font-bold mt-2">

                        {resultado.avaliacao.titulo}

                    </h1>

                    <p className="text-gray-400 mt-2">

                        Módulo: {resultado.modulo.titulo}

                    </p>

                </div>


                {/* RESUMO */}

                <div className="grid md:grid-cols-3 gap-5 mb-10">


                    {/* NOTA */}

                    <div
                        className={`rounded-2xl p-6 border ${resultado.aprovado ? "bg-green-900/20 border-green-700" : "bg-red-900/20 border-red-700"}`}
                    >

                        <div className="flex items-center gap-3">

                            {resultado.aprovado ? (

                                <Trophy
                                    className="text-green-400"
                                    size={28}
                                />

                            ) : (

                                <AlertCircle
                                    className="text-red-400"
                                    size={28}
                                />

                            )}

                            <p className="text-gray-400">
                                Nota
                            </p>

                        </div>




                        <p
                            className={`text-4xl font-bold mt-4 ${resultado.aprovado ? "text-green-400" : "text-red-400"}`}
                        >

                            {resultado.nota.toFixed(1)}

                        </p>


                        <p
                            className={`mt-2 font-medium ${resultado.aprovado ? "text-green-400" : "text-red-400"}`}
                        >

                            {resultado.aprovado
                                ? "Aprovado"
                                : "Reprovado"}

                        </p>

                    </div>

                    {/* ACERTOS */}

                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">

                        <p className="text-gray-400">
                            Acertos
                        </p>

                        <p className="text-4xl font-bold mt-4">

                            {resultado.acertos}

                            <span className="text-lg text-gray-500 ml-2">
                                / {resultado.total}
                            </span>

                        </p>

                    </div>


                    {/* PERCENTUAL */}

                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">

                        <p className="text-gray-400">
                            Aproveitamento
                        </p>

                        <p className="text-4xl font-bold mt-4">

                            {(
                                (resultado.acertos /
                                    resultado.total) *
                                100
                            ).toFixed(0)}%

                        </p>

                    </div>

                </div>


                {/* QUESTÕES */}

                {/* CONTROLE DE TENTATIVAS / REVISÃO */}

                {!resultado.aprovado && (
                    <div className="mt-6">

                        {erroNovaTentativa && <p role="alert" className="mb-4 rounded-xl border border-red-700 bg-red-900/20 p-4">{erroNovaTentativa}</p>}
                        {mensagemRevisao && <p role="status" className="mb-4 rounded-xl border border-gray-700 bg-gray-900 p-4">{mensagemRevisao}</p>}

                        {carregandoTentativas ? (
                            <p role="status" className="text-gray-300">Conferindo tentativas disponíveis...</p>
                        ) : erroTentativas ? (
                            <div role="alert" className="rounded-xl border border-yellow-700 bg-yellow-900/20 p-5">
                                <p>Não foi possível conferir suas tentativas.</p>
                                <button onClick={() => setRecarregarTentativas(valor => valor + 1)}
                                    className="mt-3 rounded-lg bg-blue-700 px-4 py-2 font-semibold">
                                    Tentar novamente
                                </button>
                            </div>
                        ) : (
                        <>

                        {/* ========================================= */}
                        {/* REVISÃO APROVADA                         */}
                        {/* ========================================= */}

                        {revisaoAprovada && qtdTentativas === 3 && (

                            <div className="bg-green-900/20 border border-green-700 rounded-xl p-5">

                                <div className="flex items-center gap-3">

                                    <CheckCircle
                                        className="text-green-400"
                                        size={25}
                                    />

                                    <p className="font-semibold text-green-400">
                                        Solicitação aprovada
                                    </p>

                                </div>

                                <p className="text-sm text-gray-400 mt-2">
                                    O professor autorizou uma nova tentativa.
                                    Você pode refazer a avaliação.
                                </p>

                                <button
                                    onClick={refazerAvaliacao}
                                    disabled={iniciandoProva}
                                    className="mt-4 bg-green-600 hover:bg-green-700 disabled:opacity-50 px-5 py-3 rounded-xl font-semibold transition"
                                >
                                    {iniciandoProva ? "Iniciando..." : "Refazer prova"}
                                </button>

                            </div>

                        )}


                        {/* ========================================= */}
                        {/* REVISÃO PENDENTE                         */}
                        {/* ========================================= */}

                        {revisaoPendente && qtdTentativas === 3 && (

                            <div className="bg-yellow-900/20 border border-yellow-700 rounded-xl p-5">

                                <p className="font-semibold text-yellow-400">
                                    Solicitação de revisão pendente
                                </p>

                                <p className="text-sm text-gray-400 mt-2">
                                    Sua solicitação está aguardando a análise
                                    do professor.
                                </p>

                                <p className="text-sm text-gray-500 mt-2">
                                    Enquanto a solicitação estiver pendente,
                                    não é possível enviar uma nova solicitação.
                                </p>

                            </div>

                        )}


                        {/* ========================================= */}
                        {/* MENOS DE 3 TENTATIVAS                    */}
                        {/* ========================================= */}

                        {qtdTentativas === 2 && resultado.revisaoMateriais?.obrigatoria && !resultado.revisaoMateriais.liberada && (
                            <div className="rounded-xl border border-amber-700 bg-amber-900/20 p-5">
                                <h2 className="font-semibold text-amber-200">Reveja os materiais antes da terceira tentativa</h2>
                                <p className="mt-3 text-sm leading-relaxed text-slate-300">Após duas reprovações, você precisa ler os textos e assistir aos vídeos deste módulo novamente. A terceira prova será liberada automaticamente, sem solicitar autorização ao professor.</p>
                                <p className="mt-3 text-sm text-amber-100">{resultado.revisaoMateriais.concluidos} de {resultado.revisaoMateriais.total} materiais revistos.</p>
                                <Link to={`/detalhe-curso?id=${resultado.cursoId}&modulo=${resultado.modulo.id}`} className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-5 py-3 font-semibold">Rever materiais do módulo</Link>
                            </div>
                        )}
                        {qtdTentativas < 3 && !(qtdTentativas === 2 && resultado.revisaoMateriais?.obrigatoria && !resultado.revisaoMateriais.liberada) && (

                            <div className="bg-blue-900/10 border border-blue-800 rounded-xl p-5">

                                <p className="font-semibold text-blue-400">
                                    Você pode realizar uma nova tentativa
                                </p>

                                <p className="text-sm text-gray-400 mt-2">
                                    Você realizou {qtdTentativas} de 3 tentativas.
                                    {qtdTentativas === 1 ? "A segunda prova usa outras questões do banco." : "A terceira prova sorteia questões do banco completo, incluindo questões das provas anteriores."}
                                </p>

                                <button
                                    onClick={refazerAvaliacao}
                                    disabled={iniciandoProva}
                                    className="mt-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-5 py-3 rounded-xl font-semibold transition"
                                >
                                    {iniciandoProva ? "Iniciando..." : "Refazer prova"}
                                </button>

                            </div>

                        )}


                        {/* ========================================= */}
                        {/* 3 TENTATIVAS - REJEITADA                */}
                        {/* ========================================= */}

                        {!revisaoAprovada &&
                            !revisaoPendente &&
                            qtdTentativas === 3 &&
                            revisaoRejeitada && (

                                <div className="bg-red-900/20 border border-red-700 rounded-xl p-5">

                                    <p className="font-semibold text-red-400">
                                        Solicitação de revisão recusada
                                    </p>

                                    <p className="text-sm text-gray-400 mt-2">
                                        O professor recusou sua solicitação anterior.
                                        Você pode enviar uma nova solicitação.
                                    </p>

                                    <textarea
                                        value={justifiativa}
                                        onChange={(e) => setJustificativa(e.target.value)}
                                        placeholder="Explique por que precisa de outra tentativa..."
                                        className="mt-4 w-full min-h-[120px] rounded-xl border border-gray-700 bg-gray-900 p-4 text-white placeholder-gray-500 outline-none focus:border-blue-500 resize-none"
                                        maxLength={1000}
                                    />

                                    <button
                                        onClick={solicitarRevisao}
                                        disabled={!justifiativa.trim() || solicitandoRevisao}
                                        className="mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-5 py-3 rounded-xl font-semibold transition"
                                    >
                                        {solicitandoRevisao
                                            ? "Enviando solicitação..."
                                            : "Solicitar nova revisão"}
                                    </button>

                                </div>

                            )}

                        {/* Revisão aprovada e prova respondida sem nota mínima */}

                        {qtdTentativas >= 4 && (
                            <div className="bg-red-900/10 border border-red-800 rounded-xl p-5">
                                <p>Você ja realizou todas as tentativas disponíveis.</p>
                            </div>
                        )}


                        {/* ========================================= */}
                        {/* 3 TENTATIVAS - SEM SOLICITAÇÃO          */}
                        {/* ========================================= */}

                        {!revisaoAprovada &&
                            !revisaoPendente &&
                            !revisaoRejeitada &&
                            qtdTentativas === 3 && (

                                <div className="bg-red-900/10 border border-red-800 rounded-xl p-5">

                                    <p className="font-semibold text-red-400">
                                        Limite de tentativas atingido
                                    </p>

                                    <p className="text-sm text-gray-400 mt-2">
                                        Você realizou as 3 tentativas disponíveis
                                        para esta avaliação.
                                    </p>

                                    <p className="text-sm text-gray-400 mt-2">
                                        Para realizar uma nova tentativa, é necessário
                                        solicitar autorização ao professor.
                                    </p>

                                    <textarea
                                        value={justifiativa}
                                        onChange={(e) => setJustificativa(e.target.value)}
                                        placeholder="Digite a justificativa para solicitar a revisão da avaliação..."
                                        className="w-full min-h-[120px] rounded-xl border border-gray-700 bg-gray-900 p-4 text-white placeholder-gray-500 outline-none focus:border-blue-500 resize-none"
                                        maxLength={1000}
                                    />

                                    <button
                                        onClick={solicitarRevisao}
                                        disabled={!justifiativa.trim() || solicitandoRevisao}
                                        className="rounded-xl bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {solicitandoRevisao ? "Enviando..." : "Enviar solicitação"}
                                    </button>

                                </div>

                            )}

                        </>
                        )}
                    </div>
                )}

                <div>

                    <h2 className="text-2xl font-bold mb-5">

                        Respostas

                    </h2>


                    <div className="space-y-5">

                        {resultado.respostas.map(
                            (resposta, index) => (

                                <div
                                    key={resposta.questaoId}
                                    className={`bg-gray-900 border rounded-2xl p-6 ${resposta.correta ? "border-green-800" : "border-red-800"}`}
                                >


                                    {/* QUESTÃO */}

                                    <div className="flex items-start gap-4">

                                        <div>

                                            {resposta.correta ? (

                                                <CheckCircle
                                                    className="text-green-400"
                                                    size={25}
                                                />

                                            ) : (

                                                <XCircle
                                                    className="text-red-400"
                                                    size={25}
                                                />

                                            )}

                                        </div>


                                        <div className="flex-1">

                                            <p className="text-sm text-gray-500 mb-2">
                                                Questão {index + 1}
                                            </p>


                                            <h3 className="text-lg font-semibold">

                                                {resposta.pergunta}

                                            </h3>

                                        </div>

                                    </div>


                                    {/* RESPOSTA DO ALUNO */}

                                    <div className="mt-6">

                                        <p className="text-sm text-gray-500 mb-2">
                                            Sua resposta
                                        </p>


                                        {resposta
                                            .alternativaSelecionada ? (

                                            <div
                                                className={`rounded-xl p-4 border ${resposta.correta ? "bg-green-900/20 border-green-700" : "bg-red-900/20 border-red-700"}`}
                                            >

                                                <div className="flex items-center gap-3">

                                                    {resposta.correta ? (

                                                        <CheckCircle
                                                            size={20}
                                                            className="text-green-400"
                                                        />

                                                    ) : (

                                                        <XCircle
                                                            size={20}
                                                            className="text-red-400"
                                                        />

                                                    )}


                                                    <span>

                                                        {
                                                            resposta
                                                                .alternativaSelecionada
                                                                .texto
                                                        }

                                                    </span>

                                                </div>

                                            </div>

                                        ) : (

                                            <div className="bg-gray-800 rounded-xl p-4 text-gray-400">

                                                Não respondeu

                                            </div>

                                        )}

                                    </div>


                                    {/* RESPOSTA CORRETA */}

                                    {!resposta.correta && (
                                        <div className="mt-4">

                                            <p className="text-sm text-gray-500 mb-2">
                                                Resposta correta
                                            </p>


                                            <div className="bg-green-900/20 border border-green-700 rounded-xl p-4">

                                                <div className="flex items-center gap-3">

                                                    <CheckCircle
                                                        size={20}
                                                        className="text-green-400"
                                                    />

                                                    <span>

                                                        {
                                                            resposta
                                                                .alternativaCorreta
                                                                ?.texto
                                                        }

                                                    </span>

                                                </div>

                                            </div>

                                        </div>
                                    )}

                                </div>

                            )
                        )}

                    </div>

                </div>


                {/* BOTÃO FINAL */}

                <div className="flex justify-center mt-10">

                    <button
                        onClick={() => navigate(-1)}
                        className="bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-xl font-semibold transition"
                    >

                        Voltar ao curso

                    </button>

                </div>

            </div>

        </div>

    );

}
