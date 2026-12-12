import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import NavBar from "../components/NavBar";
import {
    AbrirTentativa,
    BuscarTentativa,
    FinalizarTentativa,
    ResponderQuestao,
} from "../service/avaliacaoService";

interface Questao {
    que_id: number;
    que_texto: string;
    alternativa: { alt_id: number; alt_texto: string }[];
}

interface EstadoTentativa {
    tentativaId: number;
    titulo: string;
    modulo_titulo: string;
    curso: number;
    tempo: number;
    total: number;
    indiceAtual: number;
    prazo: string | null;
    agora: string;
    questao: Questao | null;
    iniciada: boolean;
    prontaParaFinalizar: boolean;
    concluida: boolean;
    respostaAceita?: boolean;
}

export default function Avaliacao() {
    const { tentativaId } = useParams();
    return <ConteudoAvaliacao key={tentativaId} tentativaId={tentativaId} />;
}

function ConteudoAvaliacao({ tentativaId }: { tentativaId: string | undefined }) {
    const id = Number(tentativaId);
    const idValido = Number.isSafeInteger(id) && id > 0;
    const navigate = useNavigate();
    const [estado, setEstado] = useState<EstadoTentativa | null>(null);
    const [escolha, setEscolha] = useState<number | null>(null);
    const [segundos, setSegundos] = useState(0);
    const [ocupado, setOcupado] = useState(false);
    const [erro, setErro] = useState<string | null>(null);
    const [aviso, setAviso] = useState<string | null>(null);
    const finalizando = useRef(false);

    const concluir = useCallback(async (atual: EstadoTentativa) => {
        if (finalizando.current) return;
        finalizando.current = true;
        setEstado(atual);
        setOcupado(true);
        try {
            await FinalizarTentativa(id);
            navigate(`/resultado/${id}`, { replace: true });
        } catch {
            setErro("Não foi possível finalizar a prova. Tente novamente.");
            finalizando.current = false;
        } finally {
            setOcupado(false);
        }
    }, [id, navigate]);

    const aplicarEstado = useCallback(async (novo: EstadoTentativa) => {
        if (novo.concluida) {
            navigate(`/resultado/${id}`, { replace: true });
            return;
        }
        const diferenca = novo.questao
            ? Date.parse(novo.prazo ?? "") - Date.parse(novo.agora) : 0;
        if (!Number.isFinite(diferenca)) {
            setEstado(null);
            setSegundos(0);
            throw new Error("Prazo da questão inválido");
        }
        setEstado(novo);
        setSegundos(Math.ceil(Math.max(0, diferenca) / 1000));
        setEscolha(null);
        setErro(null);
        setAviso(null);
        if (novo.prontaParaFinalizar) await concluir(novo);
    }, [concluir, id, navigate]);

    const sincronizar = useCallback(async () => {
        if (!Number.isSafeInteger(id) || id <= 0) {
            setErro("Endereço de prova inválido.");
            return;
        }
        setOcupado(true);
        try {
            const novo: EstadoTentativa = await BuscarTentativa(id);
            await aplicarEstado(novo);
        } catch {
            setErro("Não foi possível carregar a prova. Confira sua conexão e tente novamente.");
        } finally {
            setOcupado(false);
        }
    }, [aplicarEstado, id]);

    useEffect(() => {
        if (!idValido) return;
        let ativo = true;
        void BuscarTentativa(id)
            .then(novo => ativo ? aplicarEstado(novo) : undefined)
            .catch(() => {
                if (ativo) setErro("Não foi possível carregar a prova. Confira sua conexão e tente novamente.");
            });
        return () => { ativo = false; };
    }, [aplicarEstado, id, idValido]);

    const estadoAtual = estado?.tentativaId === id ? estado : null;
    const erroAtual = idValido ? erro : "Endereço de prova inválido.";
    const questaoId = estadoAtual?.questao?.que_id;
    useEffect(() => {
        if (!questaoId || !estadoAtual?.prazo) return;
        // A diferença entre os horários vem do servidor; o relógio do aparelho
        // serve apenas para desenhar o contador, nunca para validar respostas.
        const restante = Math.max(0, Date.parse(estadoAtual.prazo) - Date.parse(estadoAtual.agora));
        const fim = performance.now() + restante;
        const atualizar = () => setSegundos(Math.max(0, Math.ceil((fim - performance.now()) / 1000)));
        const intervalo = window.setInterval(atualizar, 500);
        const expiracao = window.setTimeout(() => void sincronizar(), restante + 100);
        return () => {
            window.clearInterval(intervalo);
            window.clearTimeout(expiracao);
        };
    }, [estadoAtual?.prazo, estadoAtual?.agora, questaoId, sincronizar]);

    async function abrir() {
        if (ocupado) return;
        setOcupado(true);
        try {
            await aplicarEstado(await AbrirTentativa(id));
        } catch {
            setErro("Não foi possível iniciar a prova. Tente novamente.");
        } finally {
            setOcupado(false);
        }
    }

    async function responder() {
        if (!estadoAtual?.questao || escolha === null || ocupado) return;
        setOcupado(true);
        try {
            const novo: EstadoTentativa = await ResponderQuestao(id, estadoAtual.questao.que_id, escolha);
            await aplicarEstado(novo);
            if (novo.respostaAceita === false && !novo.prontaParaFinalizar)
                setAviso("O prazo dessa questão terminou. Sua resposta não foi registrada.");
        } catch {
            setErro("Não foi possível enviar a resposta. Confira sua conexão e tente novamente.");
        } finally {
            setOcupado(false);
        }
    }

    return (
        <div className="min-h-screen bg-gray-950 text-white">
            <NavBar />
            <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
                {erroAtual && (
                    <div role="alert" className="mb-6 rounded-xl border border-red-500/50 bg-red-950/40 p-4">
                        <p>{erroAtual}</p>
                        {idValido && (
                            <button type="button" onClick={() => void sincronizar()} disabled={ocupado}
                                className="mt-3 rounded-lg border border-red-300 px-4 py-2 font-semibold focus-visible:outline focus-visible:outline-2 disabled:opacity-50">
                                Tentar novamente
                            </button>
                        )}
                    </div>
                )}
                {!estadoAtual && !erroAtual && <p role="status">Carregando avaliação...</p>}
                {estadoAtual && (
                    <div className="rounded-2xl border border-gray-700 bg-gray-900 p-6 shadow-xl sm:p-8">
                        <p className="text-sm font-semibold uppercase tracking-widest text-green-400">Avaliação</p>
                        <h1 className="mt-2 text-3xl font-bold">{estadoAtual.titulo}</h1>
                        <p className="mt-2 text-gray-300">Módulo: {estadoAtual.modulo_titulo}</p>

                        {!estadoAtual.iniciada && (
                            <section className="mt-8 border-t border-gray-700 pt-6" aria-label="Instruções">
                                <h2 className="text-xl font-semibold">Antes de começar</h2>
                                <ul className="mt-4 list-disc space-y-2 pl-5 text-gray-300">
                                    <li>{estadoAtual.total} questões, com {estadoAtual.tempo} minuto(s) para cada uma.</li>
                                    <li>O prazo começa ao clicar em iniciar e continua se você fechar ou recarregar a página.</li>
                                    <li>Após enviar uma resposta ou esgotar o tempo, não é possível voltar à questão anterior.</li>
                                    <li>Questões sem resposta dentro do prazo ficam em branco.</li>
                                    <li>Você precisa acertar pelo menos 75% para ser aprovado.</li>
                                </ul>
                                <button type="button" onClick={() => void abrir()} disabled={ocupado}
                                    className="mt-8 rounded-xl bg-green-600 px-6 py-3 font-semibold hover:bg-green-700 focus-visible:outline focus-visible:outline-2 disabled:opacity-50">
                                    {ocupado ? "Iniciando..." : "Iniciar avaliação"}
                                </button>
                            </section>
                        )}

                        {estadoAtual.questao && (
                            <section className="mt-8 border-t border-gray-700 pt-6">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <p className="text-gray-300">Questão {estadoAtual.indiceAtual + 1} de {estadoAtual.total}</p>
                                    <p role="timer" className="rounded-lg bg-gray-800 px-4 py-2 font-mono text-xl font-bold text-green-300">
                                        {String(Math.floor(segundos / 60)).padStart(2, "0")}:
                                        {String(segundos % 60).padStart(2, "0")}
                                    </p>
                                </div>
                                <h2 className="mt-6 text-xl font-semibold">{estadoAtual.questao.que_texto}</h2>
                                <fieldset className="mt-5 space-y-3" disabled={ocupado || segundos === 0}>
                                    <legend className="sr-only">Escolha uma alternativa</legend>
                                    {estadoAtual.questao.alternativa.map(alternativa => (
                                        <label key={alternativa.alt_id}
                                            className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-700 bg-gray-800 p-4 focus-within:border-green-400">
                                            <input type="radio" name="resposta" value={alternativa.alt_id}
                                                checked={escolha === alternativa.alt_id}
                                                onChange={() => setEscolha(alternativa.alt_id)}
                                                className="mt-1 accent-green-500" />
                                            <span>{alternativa.alt_texto}</span>
                                        </label>
                                    ))}
                                </fieldset>
                                <button type="button" onClick={() => void responder()}
                                    disabled={escolha === null || ocupado || segundos === 0}
                                    className="mt-6 rounded-xl bg-green-600 px-6 py-3 font-semibold hover:bg-green-700 focus-visible:outline focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-50">
                                    {ocupado ? "Enviando..." : "Enviar resposta"}
                                </button>
                            </section>
                        )}
                        {estadoAtual.prontaParaFinalizar && (
                            <p role="status" className="mt-8 border-t border-gray-700 pt-6">
                                {ocupado ? "Finalizando avaliação..." : "A prova terminou. Use Tentar novamente se o resultado não abrir."}
                            </p>
                        )}
                        {aviso && <p role="status" className="mt-5 text-amber-300">{aviso}</p>}
                    </div>
                )}
                <button type="button" onClick={() => navigate("/cursos")}
                    className="mt-6 text-gray-300 underline underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2">
                    Voltar aos cursos
                </button>
            </main>
        </div>
    );
}
