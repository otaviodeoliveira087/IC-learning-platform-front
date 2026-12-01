// src/pages/Register.tsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom"
import { usuarioService } from "../service/usuarioService";
import axios from "axios";

export default function RegisterProfessor() {
  const [form, setForm] = useState({
    usu_nome: "",
    usu_email: "",
    usu_senha: "",
    usu_proposta: "",
    usu_lattes: "",
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }
  const navigate = useNavigate();
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const [file, setFile] = useState<File | null>(null);


  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  }

  const [mostrarSenha, setMostrarSenha] = useState(false);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    if (enviando) return;
    setErro(null);

    if (!file) {
      setErro("Selecione seu currículo em PDF.");
      return;
    }

    const formData = new FormData();

    formData.append("usu_nome", form.usu_nome.trim());
    formData.append("usu_email", form.usu_email.trim());
    formData.append("usu_senha", form.usu_senha);
    formData.append("usu_proposta", form.usu_proposta.trim());

    // Só envia o Lattes se o usuário preencher o campo.
    if (form.usu_lattes.trim()) {
      formData.append("usu_lattes", form.usu_lattes.trim());
    }

    formData.append("file", file);

    setEnviando(true);
    try {
      await usuarioService.createUserProf(formData);
      navigate("/login", { state: { message: "Cadastro de professor enviado para análise. Você poderá entrar após a aprovação da administração." } });
    } catch (error: unknown) {
      const mensagem = axios.isAxiosError(error) ? error.response?.data?.message : null;
      setErro(typeof mensagem === "string" ? mensagem :
        Array.isArray(mensagem) ? mensagem.join(" ") : "Não foi possível enviar o cadastro. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  };


  return (
    <>
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white px-4 py-8">
        <p className="mb-5"><strong>
          <Link to="/" className="text-blue-400">
            IC Learn Platform
          </Link>
        </strong></p>
        <div className="bg-gray-800 p-5 sm:p-8 rounded-xl w-11/12">
          <h1 className="text-2xl font-bold mb-6 text-center">
            Criar conta Professor
          </h1>

          {erro && <p role="alert" className="mb-4 rounded-lg border border-red-800 bg-red-950/40 p-3 text-red-200">{erro}</p>}
          <form onSubmit={handleSubmit} aria-busy={enviando} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-1">
                <label htmlFor="usu_nome">Nome</label>
                <input
                  type="text"
                  name="usu_nome"
                  id="usu_nome"
                  autoComplete="name"
                  placeholder="Nome"
                  value={form.usu_nome}
                  onChange={handleChange}
                  className="p-3 rounded-lg bg-gray-700 outline-none"
                  required
                />
                <label htmlFor="usu_email">Email</label>
                <input
                  type="email"
                  name="usu_email"
                  id="usu_email"
                  autoComplete="email"
                  placeholder="Email"
                  value={form.usu_email}
                  onChange={handleChange}
                  className="p-3 rounded-lg bg-gray-700 outline-none"
                  required
                />

                <label htmlFor="usu_senha">Senha</label>

                <div className="relative">
                  <input
                    type={mostrarSenha ? "text" : "password"}
                    name="usu_senha"
                    id="usu_senha"
                    autoComplete="new-password"
                    placeholder="Senha"
                    value={form.usu_senha}
                    onChange={handleChange}
                    className="w-full p-3 pr-12 rounded-lg bg-gray-700 outline-none"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setMostrarSenha(!mostrarSenha)}
                    aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                    title={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                    className="absolute inset-y-0 right-0 flex items-center justify-center px-3 text-gray-300 hover:text-white"
                  >
                    {mostrarSenha ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 3l18 18" />
                        <path d="M10.58 10.58a2 2 0 0 0 2.83 2.83" />
                        <path d="M9.88 5.09A10.7 10.7 0 0 1 12 4.9c5 0 8.27 4.11 9.5 7.1a11.8 11.8 0 0 1-3.1 4.27" />
                        <path d="M6.61 6.61A13.4 13.4 0 0 0 2.5 12c1.23 2.99 4.5 7.1 9.5 7.1a10.7 10.7 0 0 0 5.39-1.41" />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>

                <label htmlFor="usu_proposta">Tema do curso</label>
                <input
                  type="text"
                  name="usu_proposta"
                  id="usu_proposta"
                  placeholder="Tema do curso"
                  value={form.usu_proposta}
                  onChange={handleChange}
                  className="p-3 rounded-lg bg-gray-700 outline-none"
                  required
                />
              </div>

              <div className="flex min-w-0 flex-col gap-1">
                <div className="flex flex-col gap-1">

                  <label htmlFor="file">Upload Currículo PDF</label>

                  <input
                    id="file"
                    name="file"
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={handleFileChange}
                    className="w-full min-w-0 p-3 rounded-lg bg-gray-700 outline-none"
                    required
                  />

                </div>

                <label htmlFor="usu_lattes">Link currículo lattes</label>
                <input
                  type="text"
                  name="usu_lattes"
                  id="usu_lattes"
                  placeholder="Currículo lattes (opcional)"
                  value={form.usu_lattes}
                  onChange={handleChange}
                  className="p-3 rounded-lg bg-gray-700 outline-none"
                />

              </div>
              <button
                type="submit"
                disabled={enviando}
                className="bg-blue-600 p-3 rounded-lg hover:bg-blue-700 mt-2 disabled:opacity-60 md:col-span-2"
              >
                {enviando ? "Enviando cadastro..." : "Cadastrar"}
              </button>
            </div>

          </form>


          <p className="text-center text-gray-400 mt-4">
            Já tem conta?{" "}
            <Link to="/login" className="text-blue-400">
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
