// src/pages/Login.tsx
import { useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { VerifyLogin } from "../service/auth";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Login() {

    const [mostrarSenha, setMostrarSenha] = useState(false);

    const [form, setForm] = useState({
        usu_email: "",
        usu_senha: ""
    });

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const location = useLocation();
    const mensagemCadastro = typeof location.state?.message === "string" ? location.state.message : null;
    const [erro, setErro] = useState<string | null>(null);
    const [entrando, setEntrando] = useState(false);

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (entrando) return;
        setEntrando(true);
        setErro(null);

        try {
            const response = await VerifyLogin(form.usu_email, form.usu_senha);

            localStorage.setItem("token", response.access_token);

            localStorage.setItem("user", JSON.stringify(response.user));

            if (response.user.tiu_id == 1) {
                navigate("/pendentes");
            } else if (response.user.tiu_id == 2) {
                navigate("/meus-cursos");
            } else {
                navigate("/cursos");
            }
        } catch (error: unknown) {
            const mensagem = axios.isAxiosError(error) ? error.response?.data?.message : null;
            const texto = typeof mensagem === "string" ? mensagem :
                Array.isArray(mensagem) ? mensagem.filter((item: unknown): item is string => typeof item === "string").join(" ") : "";
            const status = axios.isAxiosError(error) ? error.response?.status : null;
            setErro(status === 401
                ? "Confira seu e-mail e senha. Professores precisam de cadastro aprovado para entrar."
                : texto || "Não foi possível entrar. Tente novamente.");
        } finally {
            setEntrando(false);
        }
    };
    return (
        <>
            <div className="min-h-screen flex items-center flex-col justify-center bg-gray-900 text-white px-4 py-8">
                <p className="mb-5"><strong>
                    <Link to="/" className="text-blue-400">
                        IC Learn Platform
                    </Link>
                </strong></p>

                <div className="bg-gray-800 p-5 sm:p-8 rounded-xl w-full max-w-md">

                    <h1 className="text-2xl font-bold mb-6 text-center">
                        Entrar
                    </h1>

                    {searchParams.get("session") === "expired" && (
                        <p role="status" className="mb-4 text-amber-200">
                            Sua sessão expirou ou foi encerrada. Entre novamente para continuar.
                        </p>
                    )}

                    {mensagemCadastro && <p role="status" className="mb-4 rounded-lg border border-emerald-700 bg-emerald-950/40 p-3 text-emerald-200">{mensagemCadastro}</p>}
                    {erro && <p role="alert" className="mb-4 rounded-lg border border-red-800 bg-red-950/40 p-3 text-red-200">{erro}</p>}
                    <form onSubmit={handleSubmit} aria-busy={entrando} className="flex flex-col gap-4">
                        <label htmlFor="usu_email">E-mail</label>
                        <input
                            type="email"
                            name="usu_email"
                            id="usu_email"
                            autoComplete="username"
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
                                autoComplete="current-password"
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

                        <button
                            type="submit"
                            disabled={entrando}
                            className="bg-blue-600 p-3 rounded-lg hover:bg-blue-700 disabled:opacity-60"
                        >
                            {entrando ? "Entrando..." : "Entrar"}
                        </button>
                    </form>

                    <p className="text-center text-gray-400 mt-4">
                        Não possui conta?{" "}
                        <Link to="/register" className="text-blue-400">
                            Criar conta
                        </Link>
                    </p>
                </div>
            </div>
        </>
    );
}
