import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import NavBar from "../components/NavBar";
import { CreateCurso } from "../service/cursoService";

export default function CriarCurso() {
    const [form, setForm] = useState({
        cur_titulo: "",
        cur_descricao: "",
        cur_publico: "",
        cur_n_modulos: "",
        cur_carga_horaria_modulos: "",
        cur_forma_avaliacao: "",
    });

    const [file, setFile] = useState<File | null>(null);
    const [conteudoModulo, setConteudoModulo] = useState<File | null>(null);
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    }

    function handleConteudoChange(e: React.ChangeEvent<HTMLInputElement>) {
        if (e.target.files?.[0]) {
            setConteudoModulo(e.target.files[0]);
        }
    }

    const navigate = useNavigate();

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        if (enviando) return;
        setErro(null);

        if (!file) {
            setErro("Selecione uma imagem para a capa.");
            return;
        }

        if (!conteudoModulo) {
            setErro("Selecione o arquivo do conteúdo do módulo.");
            return;
        }

        const formData = new FormData();

        formData.append("cur_titulo", form.cur_titulo);
        formData.append("cur_descricao", form.cur_descricao);
        formData.append("cur_publico", form.cur_publico);
        formData.append("cur_n_modulos", form.cur_n_modulos);
        formData.append(
            "cur_forma_avaliacao",
            form.cur_forma_avaliacao
        );

        // Arquivos enviados ao backend para upload no S3
        formData.append("file", file);
        formData.append("conteudoModulo", conteudoModulo);

        setEnviando(true);
        setErro(null);
        try {
            await CreateCurso(formData);
            navigate("/meus-cursos", { state: { message: "Proposta enviada para análise. Acompanhe a situação do curso abaixo." } });
        } catch (error) {
            const mensagem = axios.isAxiosError(error) ? error.response?.data?.message : null;
            setErro(typeof mensagem === "string" ? mensagem :
                Array.isArray(mensagem) ? mensagem.join(" ") :
                    "Não foi possível enviar a proposta. Tente novamente.");
        } finally {
            setEnviando(false);
        }
    };



    return (
        <div className="min-h-screen bg-gray-900 text-white">
            <NavBar />

            <div className="min-h-screen flex items-center flex-col justify-center bg-gray-900 text-white">


                <div className="bg-gray-800 p-5 sm:p-8 rounded-xl w-11/12 ">

                    <h1 className="text-2xl mb-6 font-bold text-center">
                        Nova Proposta de Curso
                    </h1>

                    <form onSubmit={handleSubmit} aria-busy={enviando} className="flex flex-col gap-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="flex min-w-0 flex-col gap-4">
                                <div className="flex flex-col gap-1">
                                    <label htmlFor="cur_titulo">Título do Curso</label>
                                    <input
                                        type="text"
                                        name="cur_titulo"
                                        id="cur_titulo"
                                        placeholder="Título do Curso"
                                        value={form.cur_titulo}
                                        onChange={handleChange}
                                        className="w-full min-w-0 p-3 rounded-lg bg-gray-700 outline-none"
                                        required
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label htmlFor="cur_capa">Imagem de capa</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        id="cur_capa"
                                        onChange={handleFileChange}
                                        className="w-full min-w-0 p-3 rounded-lg bg-gray-700 outline-none"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label htmlFor="cur_descricao">Descrição do Curso</label>
                                    <input
                                        type="text"
                                        name="cur_descricao"
                                        id="cur_descricao"
                                        placeholder="Descrição do Curso"
                                        value={form.cur_descricao}
                                        onChange={handleChange}
                                        className="w-full min-w-0 p-3 rounded-lg bg-gray-700 outline-none"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label htmlFor="cur_forma_avaliacao">Forma de avaliação</label>
                                    <input
                                        type="text"
                                        name="cur_forma_avaliacao"
                                        id="cur_forma_avaliacao"
                                        placeholder="Forma de avaliação"
                                        value={form.cur_forma_avaliacao}
                                        onChange={handleChange}
                                        className="w-full min-w-0 p-3 rounded-lg bg-gray-700 outline-none"
                                    />
                                </div>
                            </div>
                            <div className="flex min-w-0 flex-col gap-4">
                                <div className="flex flex-col gap-1">
                                    <label htmlFor="cur_publico">Público alvo</label>
                                    <input
                                        type="text"
                                        name="cur_publico"
                                        id="cur_publico"
                                        placeholder="Público alvo"
                                        value={form.cur_publico}
                                        onChange={handleChange}
                                        className="w-full min-w-0 p-3 rounded-lg bg-gray-700 outline-none"
                                        required
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label htmlFor="cur_n_modulos">Número de Módulos</label>
                                    <input
                                        type="text"
                                        name="cur_n_modulos"
                                        id="cur_n_modulos"
                                        placeholder="Número de módulos"
                                        value={form.cur_n_modulos}
                                        onChange={handleChange}
                                        className="w-full min-w-0 p-3 rounded-lg bg-gray-700 outline-none"
                                        required
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label htmlFor="conteudo_modulo">Conteúdo do módulo</label>

                                    <input
                                        type="file"
                                        accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.rar,.mp4"
                                        id="conteudo_modulo"
                                        onChange={handleConteudoChange}
                                        className="w-full min-w-0 p-3 rounded-lg bg-gray-700 outline-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* <input
                            type="text"
                            name="cur_capa_url"
                            placeholder="URL da Capa do Curso"
                            value={form.cur_capa_url}
                            onChange={handleChange}
                            className="p-3 rounded-lg bg-gray-700 outline-none"
                            required
                        /> */}
                        {/* <div className="flex flex-col gap-1  m-auto">
                            <label htmlFor="">Upload currículo</label>
                            <input
                                type="file"
                                accept=".pdf"
                                onChange={handleFileChange}
                                className="p-3 rounded-lg bg-gray-700 outline-none"
                            />
                        </div> */}
                        <button
                            type="submit"
                            disabled={enviando}
                            className="bg-blue-600 p-3 rounded-lg hover:bg-blue-700 mt-4 disabled:opacity-60"
                        >
                            {enviando ? "Enviando proposta..." : "Propor Curso"}
                        </button>
                        {erro && <p role="alert" className="text-red-300">{erro}</p>}
                    </form>



                </div>
            </div>
        </div>
    );
}
