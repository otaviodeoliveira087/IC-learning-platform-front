import { useEffect, useState } from "react";
import axios from "axios";
import NavBar from "../components/NavBar";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { ChevronDown, PlayCircle, FileText, ClipboardCheck } from "lucide-react";
import { GetCursoId } from "../service/cursoService";
import { CriarMatricula, BuscarMatriculaCurso } from "../service/matriulaService";
import { ConcluirMaterial } from "../service/materialService";
import { IniciarProva } from "../service/avaliacaoService";

interface Material {
    mat_id: number;
    mat_titulo: string;
    mat_url: string | null;
    mat_ordem: number;

    tim_tipo_matarial: {
        tim_nome: string;
    };
}

interface Avaliacao {
    revisaoMateriais?: { obrigatoria: boolean; liberada: boolean; total: number; concluidos: number; pendentes: number[] } | null;
    ava_id: number;
    ava_titulo: string;
    respondida?: boolean;
    nota?: number;
    acertos?: number;

    tentativa_id?: number;
}

interface Modulo {
    mod_id: number;
    mod_titulo: string;
    mod_descricao: string;

    materais: Material[];

    avaliacao?: Avaliacao | null;
}
interface Curso {
    podeEditar?: boolean;
    cur_titulo: string;
    cur_descricao: string;
    cur_capa_url: string;

    modulos: Modulo[];
}

export default function DetalheCurso() {
    const [searchParam] = useSearchParams();
    const id = searchParam.get("id");
    return <ConteudoDetalheCurso key={id ?? "sem-id"} id={id} moduloInicial={Number(searchParam.get("modulo")) || null} />;
}

function ConteudoDetalheCurso({ id, moduloInicial }: { id: string | null; moduloInicial: number | null }) {
    const [materialConcluido, setMaterialConcluido] =
        useState(false);
    const [concluindoMaterial, setConcluindoMaterial] = useState(false);
    const [erroMaterial, setErroMaterial] = useState<string | null>(null);
    const [erroMatricula, setErroMatricula] = useState<string | null>(null);
    const [matriculando, setMatriculando] = useState(false);
    const userStorage = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user")!)
        : null;
    const navigate = useNavigate();

    const [curso, setCurso] = useState<Curso | null>(null);
    const [estado, setEstado] = useState<"carregando" | "pronto" | "erro" | "indisponivel">(
        id ? "carregando" : "indisponivel"
    );
    const [tentativa, setTentativa] = useState(0);
    const [moduloAberto, setModuloAberto] = useState<number | null>(moduloInicial);

    const [materialSelecionado, setMaterialSelecionado] = useState<Material | null>(null);


    const iniciarProva = async (avaId: number) => {

        try {

            const prova = await IniciarProva(avaId);

            navigate(`/avaliacao/${prova.tentativaId}`);

        } catch (err) {
            const mensagem = axios.isAxiosError(err) ? err.response?.data?.message : null;
            alert(typeof mensagem === "string" ? mensagem : "Não foi possível iniciar a prova. Tente novamente.");
        }

    };

    const [matricula, setMatricula] = useState<{
        matriculado: boolean;
        progresso: number;
        mac_id: number;
    } | null>(null);

    useEffect(() => {
        if (!id) return;

        const userStorage = localStorage.getItem("user");

        if (!userStorage) {
            alert("Faça login para acessar os detalhes do curso.");
            navigate("/login");
            return;
        }

        let ativo = true;
        const fetchCurso = async () => {
            setEstado("carregando");
            try {
                const user = JSON.parse(userStorage);

                const data = await GetCursoId(id);
                if (!data) {
                    if (ativo) setEstado("indisponivel");
                    return;
                }

                const matriculaData = await BuscarMatriculaCurso(
                    user.usu_id,
                    Number(id)
                );

                if (ativo) {
                    setCurso(data);
                    setMatricula(matriculaData ? {
                        matriculado: true,
                        progresso: matriculaData.progresso ?? 0,
                        mac_id: matriculaData.mac_id,
                    } : null);
                    setEstado("pronto");
                }
            } catch (error) {
                console.error("Erro ao carregar curso:", error);
                if (axios.isAxiosError(error) && error.response?.status === 401) {
                    if (ativo) navigate("/login");
                    return;
                }
                if (ativo) setEstado(axios.isAxiosError(error) && error.response?.status === 404
                    ? "indisponivel" : "erro");
            }
        };

        void fetchCurso();
        return () => { ativo = false; };
    }, [id, navigate, tentativa]);

    const toggleModulo = (id: number) => {
        setModuloAberto(moduloAberto === id ? null : id);
    };

    async function concluirMaterial(matId: number, macId: number) {
        setConcluindoMaterial(true);
        setErroMaterial(null);
        try {

            const data = await ConcluirMaterial(matId, macId);
            if (typeof data?.progresso !== "number" || !Number.isFinite(data.progresso)) {
                throw new Error("Resposta incompleta ao concluir material");
            }

            setMatricula((prev) => {
                if (!prev) return prev;

                return {
                    ...prev,
                    progresso: data.progresso,
                };
            });
            setMaterialConcluido(true);
            if (id) {
                try { setCurso(await GetCursoId(id)); }
                catch { setErroMaterial("Conclusão salva. Recarregue a página para conferir a liberação da prova."); }
            }

        } catch (error) {
            const mensagem = axios.isAxiosError(error) ? error.response?.data?.message : null;
            setErroMaterial(typeof mensagem === "string" ? mensagem :
                "Não foi possível registrar a conclusão. Tente novamente.");
        } finally {
            setConcluindoMaterial(false);
        }
    }

    const handleVideoProgress = async (
        e: React.SyntheticEvent<HTMLVideoElement>
    ) => {

        if (
            !materialSelecionado ||
            !matricula ||
            materialConcluido
        ) return;

        const video = e.currentTarget;

        if (!video.duration) return;

        const percentual =
            (video.currentTime / video.duration) * 100;

        if (percentual < 95) return;

        setMaterialConcluido(true);
        await concluirMaterial(materialSelecionado.mat_id, matricula.mac_id);
    };

    const handleComecarCurso = async () => {
        if (matriculando) return;
        setMatriculando(true);
        setErroMatricula(null);
        try {
            if (!id) return;

            // Verifica login antes de tentar matricular
            if (!userStorage) {
                return navigate("/login", { state: { message: "Entre na sua conta para se matricular no curso." } });
            }

            await CriarMatricula(Number(id));

            return navigate("/area-candidato", { state: { message: "Matrícula realizada! Seu curso já está disponível abaixo." } });

        } catch (error) {
            const mensagem = axios.isAxiosError(error) ? error.response?.data?.message : null;
            setErroMatricula(typeof mensagem === "string" ? mensagem : "Não foi possível realizar a matrícula. Tente novamente.");
        } finally {
            setMatriculando(false);
        }
    };

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        });
    }

    const renderConclusaoMaterial = (manual: boolean) => {
        if (!matricula || !materialSelecionado ||
            (!manual && !materialConcluido && !erroMaterial)) return null;

        const matId = materialSelecionado.mat_id;
        const macId = matricula.mac_id;
        return (
            <div className="mt-4">
                {erroMaterial && <p role="alert" className="mb-2 text-red-300">{erroMaterial}</p>}
                <button
                    className="bg-green-600 px-4 py-2 rounded disabled:opacity-60"
                    disabled={concluindoMaterial || (materialConcluido && !erroMaterial)}
                    onClick={() => void concluirMaterial(matId, macId)}
                >
                    {concluindoMaterial ? "Registrando conclusão..." :
                        erroMaterial ? "Tentar registrar conclusão" :
                            materialConcluido ? "Conclusão registrada" : "Marcar como concluído"}
                </button>
            </div>
        );
    };

    const renderMaterial = () => {

        if (!matricula?.matriculado && !curso?.podeEditar) {
            return (
                <div className="bg-gray-900 rounded-2xl min-h-48 sm:min-h-64 flex items-center justify-center p-6 text-center text-gray-300 border border-gray-800">
                    Faça matrícula para acessar os conteúdos do curso
                </div>
            );
        }

        if (!materialSelecionado) {
            return (
                <div className="bg-gray-900 rounded-2xl min-h-48 sm:min-h-64 flex items-center justify-center p-6 text-center text-gray-300 border border-gray-800">
                    Selecione um conteúdo para visualizar
                </div>
            );
        }

        if (!materialSelecionado.mat_url) {
            return <div className="text-gray-400">Este material está indisponível no momento.</div>;
        }

        const tipo = materialSelecionado.tim_tipo_matarial?.tim_nome?.toLowerCase();

        // vídeo
        if (tipo === "vídeo" || tipo === "video") {
            return (
                <>
                    <video
                        key={materialSelecionado.mat_id}
                        controls
                        className="w-full aspect-video rounded-2xl bg-black"
                        onTimeUpdate={handleVideoProgress}
                    >
                        <source
                            src={materialSelecionado.mat_url}
                            type="video/mp4"
                        />
                    </video>
                    {renderConclusaoMaterial(false)}
                </>
            );
        }

        // imagem
        if (tipo === "imagem") {
            return (
                <>
                    <img
                        src={materialSelecionado.mat_url}
                        alt={materialSelecionado.mat_titulo}
                        className="w-full max-h-[500px] object-contain rounded-2xl bg-gray-900"
                    />
                    {renderConclusaoMaterial(true)}
                </>
            );
        }

        // pdf
        if (tipo === "pdf") {
            return (
                <>
                    <iframe
                        src={materialSelecionado.mat_url}
                        title={materialSelecionado.mat_titulo}
                        className="w-full h-[60vh] min-h-80 sm:h-[600px] rounded-2xl border border-gray-800"
                    />
                    <a href={materialSelecionado.mat_url} target="_blank" rel="noreferrer"
                        className="mt-3 inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-blue-300 underline underline-offset-4 hover:text-blue-200">
                        Abrir PDF em outra aba
                    </a>
                    {renderConclusaoMaterial(true)}
                </>
            );
        }

        // documento / outro
        return (
            <div className="bg-gray-900 rounded-2xl p-8 text-center border border-gray-800">
                <p className="mb-4">
                    Este conteúdo precisa ser aberto externamente.
                </p>

                <a
                    href={materialSelecionado.mat_url}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-blue-600 hover:bg-blue-700 px-5 py-3 rounded-xl"
                >
                    Abrir Material
                </a>
                {renderConclusaoMaterial(true)}
            </div>
        );
    };

    if (estado !== "pronto" || !curso) {
        return (
            <div className="min-h-screen bg-gray-950 text-white">
                <NavBar />
                <main className="mx-auto max-w-2xl px-6 py-24 text-center" aria-live="polite">
                    <h1 className="text-3xl font-bold">
                        {estado === "carregando" ? "Carregando curso..." :
                            estado === "indisponivel" ? "Curso indisponível" : "Não foi possível carregar o curso"}
                    </h1>
                    {estado !== "carregando" && (
                        <div className="mt-6 flex justify-center gap-3">
                            {estado === "erro" && (
                                <button className="rounded-lg bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                                    onClick={() => setTentativa((valor) => valor + 1)}>Tentar novamente</button>
                            )}
                            <button className="rounded-lg border border-gray-600 px-5 py-3 font-semibold hover:bg-gray-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                                onClick={() => navigate("/cursos")}>Voltar aos cursos</button>
                        </div>
                    )}
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-950 text-white">
            <NavBar />

            <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 sm:py-10">
                <header className="mb-7 border-b border-gray-800 pb-7">
                    <Link to="/cursos" className="mb-4 inline-flex min-h-11 items-center rounded-lg text-sm font-semibold text-blue-300 hover:text-blue-200">← Voltar aos cursos</Link>
                    <h1 className="break-words text-3xl font-bold tracking-tight sm:text-4xl">{curso.cur_titulo}</h1>
                    <p className="mt-4 max-w-3xl break-words leading-relaxed text-gray-300">{curso.cur_descricao}</p>
                </header>
                <div className="grid lg:grid-cols-3 gap-8">

                    {/* Conteúdo principal */}
                    <div className="min-w-0 order-2 lg:order-1 lg:col-span-2">
                        {renderMaterial()}

                        {/* Módulos */}
                        <div className="mt-10">
                            <h2 className="text-2xl font-semibold mb-5">
                                Conteúdo do Curso
                            </h2>

                            <div className="space-y-4">
                                {curso.modulos?.map((modulo) => (
                                    <div
                                        key={modulo.mod_id}
                                        className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden"
                                    >
                                        <button
                                            type="button"
                                            aria-expanded={moduloAberto === modulo.mod_id}
                                            aria-controls={`conteudo-modulo-${modulo.mod_id}`}
                                            onClick={() =>
                                                toggleModulo(modulo.mod_id)
                                            }
                                            className="w-full flex justify-between items-center gap-3 p-4 sm:p-5 hover:bg-gray-800 transition-colors"
                                        >
                                            <div className="min-w-0 text-left">
                                                <h3 className="break-words font-semibold text-lg">
                                                    {modulo.mod_titulo}
                                                </h3>

                                                <p className="text-sm text-gray-400">
                                                    {modulo.materais?.length || 0} {modulo.materais?.length === 1 ? "conteúdo" : "conteúdos"}
                                                </p>
                                            </div>

                                            <ChevronDown
                                                className={`shrink-0 transition-transform duration-300 ${moduloAberto === modulo.mod_id
                                                    ? "rotate-180"
                                                    : ""
                                                    }`}
                                            />
                                        </button>

                                        {/* Accordion */}
                                        <div
                                            id={`conteudo-modulo-${modulo.mod_id}`}
                                            hidden={moduloAberto !== modulo.mod_id}
                                        >
                                            <div className="p-3 sm:p-5 border-t border-gray-800">
                                                {modulo.avaliacao?.revisaoMateriais?.obrigatoria && <div role="status" className="mb-5 rounded-xl border border-amber-700 bg-amber-900/20 p-4">
                                                    <p className="font-semibold text-amber-200">{modulo.avaliacao.revisaoMateriais.liberada ? "Revisão concluída: terceira tentativa liberada" : "Reveja os materiais para liberar a terceira tentativa"}</p>
                                                    <p className="mt-2 text-sm text-slate-300">{modulo.avaliacao.revisaoMateriais.concluidos} de {modulo.avaliacao.revisaoMateriais.total} materiais revistos após a segunda reprovação. Abra cada material e registre sua conclusão novamente.</p>
                                                    {modulo.avaliacao.revisaoMateriais.liberada && <button onClick={() => void iniciarProva(modulo.avaliacao!.ava_id)} className="mt-4 min-h-11 rounded-xl bg-blue-600 px-4 py-2 font-semibold">Iniciar terceira tentativa</button>}
                                                </div>}
                                                <div className="space-y-3">
                                                    {modulo.materais?.length ? (
                                                        modulo.materais.map((conteudo) => (
                                                            <button
                                                                key={conteudo.mat_id}
                                                                disabled={concluindoMaterial}
                                                                onClick={() => {
                                                                    setMaterialSelecionado(conteudo);
                                                                    setMaterialConcluido(false);
                                                                    setErroMaterial(null);
                                                                    scrollToTop();
                                                                }}
                                                                className={`w-full text-left bg-gray-800 p-4 rounded-xl hover:text-blue-300 hover:bg-gray-700 transition-colors ${materialSelecionado?.mat_id === conteudo.mat_id ? "ring-1 ring-blue-400 text-blue-300" : ""}`}
                                                            >
                                                                <div className="flex min-w-0 items-center gap-3">

                                                                    {conteudo.tim_tipo_matarial?.tim_nome?.toLowerCase() ===
                                                                        "vídeo" ||
                                                                        conteudo.tim_tipo_matarial?.tim_nome?.toLowerCase() ===
                                                                        "video" ? (
                                                                        <PlayCircle className="shrink-0" size={22} aria-hidden="true" />
                                                                    ) : (
                                                                        <FileText className="shrink-0" size={22} aria-hidden="true" />
                                                                    )}

                                                                    <div className="min-w-0">
                                                                        <p className="break-words font-medium">
                                                                            {conteudo.mat_titulo}
                                                                        </p>

                                                                        <p className="text-sm text-gray-400">
                                                                            {
                                                                                conteudo.tim_tipo_matarial
                                                                                    ?.tim_nome
                                                                            }
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </button>))
                                                    ) : (
                                                        <div className="text-gray-500 text-sm">
                                                            Nenhum material neste módulo
                                                        </div>
                                                    )}
                                                    {modulo.avaliacao && (

                                                        <button
                                                            disabled={curso.podeEditar && !matricula?.matriculado}
                                                            onClick={() => {

                                                                if (modulo.avaliacao?.respondida || modulo.avaliacao?.tentativa_id) {
                                                                    navigate(`/resultado/${modulo.avaliacao.tentativa_id}`);
                                                                } else {
                                                                    iniciarProva(modulo.avaliacao!.ava_id);
                                                                }

                                                            }}
                                                            className="w-full flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between disabled:cursor-not-allowed disabled:opacity-60
                   bg-indigo-900/40
                   border border-indigo-700
                   hover:bg-indigo-800
                   p-4
                   rounded-xl
                   transition"
                                                        >

                                                            <div className="flex min-w-0 items-center gap-3">

                                                                <ClipboardCheck className="shrink-0" size={22} aria-hidden="true" />

                                                                <div className="min-w-0 text-left">

                                                                    <p className="break-words font-medium">
                                                                        {modulo.avaliacao.ava_titulo}
                                                                    </p>

                                                                    <p className="text-sm text-gray-300">
                                                                        {modulo.avaliacao.respondida
                                                                            ? "Última tentativa"
                                                                            : "Atividade Avaliativa"}
                                                                    </p>
                                                                </div>

                                                            </div>

                                                            <div className="text-left sm:text-right">

                                                                {!modulo.avaliacao.respondida ? (

                                                                    <span className="text-sm text-indigo-300">
                                                                        {curso.podeEditar && !matricula?.matriculado
                                                                            ? "Disponível para alunos matriculados"
                                                                            : "Responder"}
                                                                    </span>

                                                                ) : (

                                                                    <>
                                                                        <p className="font-semibold">
                                                                            Nota {modulo.avaliacao.nota?.toFixed(1)}
                                                                        </p>

                                                                        <p
                                                                            className={`text-sm ${modulo.avaliacao.nota! >= 7.5
                                                                                ? "text-green-400"
                                                                                : "text-red-400"
                                                                                }`}
                                                                        >
                                                                            {modulo.avaliacao.nota! >= 7.5
                                                                                ? "Aprovado"
                                                                                : "Reprovado"}
                                                                        </p>

                                                                        <p className="text-xs text-gray-400">
                                                                            {modulo.avaliacao.acertos} acertos
                                                                        </p>

                                                                        <p className="text-xs text-indigo-300 mt-1">
                                                                            Ver resultado
                                                                        </p>
                                                                    </>

                                                                )}

                                                            </div>

                                                        </button>

                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <aside className="min-w-0 order-1 lg:order-2" aria-label="Matrícula e informações do curso">
                        <div className="bg-gray-900 rounded-2xl p-5 sm:p-6 border border-gray-800 lg:sticky lg:top-24">
                            <h2 className="text-xl font-bold mb-4">
                                Sobre o Curso
                            </h2>

                            <div className="space-y-4 text-gray-300">
                                <div>
                                    <p className="text-gray-500 text-sm">
                                        Total de Módulos
                                    </p>
                                    <p>
                                        {curso.modulos?.length || 0}
                                    </p>
                                </div>

                                {/* <div>
                                    <p className="text-gray-500 text-sm">
                                        Conteúdos
                                    </p>
                                    <p>
                                        {curso.modulos?.reduce(
                                            (acc, mod) =>
                                                acc +
                                                (mod.materais?.length || 0),
                                            0
                                        )}
                                    </p>
                                </div> */}
                            </div>

                            <div className="mt-6">
                                {erroMatricula && <p role="alert" className="mb-4 rounded-xl border border-red-800 bg-red-900/20 p-3 text-sm text-red-200">{erroMatricula}</p>}
                                {curso.podeEditar && !matricula?.matriculado ? (
                                    <p className="text-sm text-gray-300">
                                        Prévia do curso: você pode conferir os materiais sem se matricular.
                                    </p>
                                ) : matricula?.matriculado ? (
                                    <div className="space-y-3">
                                        <div className="bg-green-900/30 border border-green-700 rounded-xl p-4">
                                            <p className="font-semibold text-green-400">
                                                Você já está matriculado
                                            </p>

                                            <p className="text-sm text-gray-300 mt-1">
                                                Progresso: {matricula.progresso}%
                                            </p>

                                            <div className="w-full bg-gray-800 rounded-full h-3 mt-3 overflow-hidden">
                                                <div
                                                    className="bg-green-500 h-full transition-all"
                                                    style={{
                                                        width: `${matricula.progresso}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        {/* <button
                                            className="w-full bg-green-600 hover:bg-green-700 transition py-3 rounded-xl font-semibold"
                                        >
                                            Continuar Curso
                                        </button> */}
                                    </div>
                                ) : (
                                    <button
                                        disabled={matriculando}
                                        onClick={() => {
                                            handleComecarCurso()
                                        }}
                                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 transition-colors py-3 rounded-xl font-semibold"
                                    >
                                        {matriculando ? "Realizando matrícula..." : "Começar Curso"}
                                    </button>
                                )}
                            </div>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    );
}
