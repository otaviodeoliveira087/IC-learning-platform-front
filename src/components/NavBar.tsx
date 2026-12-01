import { useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { logout } from "../utils/auth";

export default function NavBar() {
    const userStorage = JSON.parse(localStorage.getItem("user") || "{}");

    const [user, setUser] = useState({
        nome: userStorage.usu_nome || "",
        email: userStorage.usu_email || "",
        tipoUsuario: userStorage.tiu_id || 0
    });

    const [menuAberto, setMenuAberto] = useState(false);
    const [cursosAberto, setCursosAberto] = useState(false);
    const navRef = useRef<HTMLElement>(null);
    const cursosButtonRef = useRef<HTMLButtonElement>(null);
    const menuButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        function fecharFora(event: PointerEvent) {
            if (navRef.current && !navRef.current.contains(event.target as Node)) {
                setMenuAberto(false);
                setCursosAberto(false);
            }
        }
        document.addEventListener("pointerdown", fecharFora);
        return () => document.removeEventListener("pointerdown", fecharFora);
    }, []);

    const navigate = useNavigate();

    useEffect(() => {
        function atualizarUsuario() {
            const updatedUser = JSON.parse(localStorage.getItem("user") || "{}");

            setUser({
                nome: updatedUser.usu_nome || "",
                email: updatedUser.usu_email || "",
                tipoUsuario: updatedUser.tiu_id || 0
            });
        }

        atualizarUsuario();

        window.addEventListener("storage", atualizarUsuario);

        return () => {
            window.removeEventListener("storage", atualizarUsuario);
        };
    }, []);

    // Controle de permissão
    const podeCriar = user.tipoUsuario === 1 || user.tipoUsuario === 2;
    const professor = user.tipoUsuario === 2;
    const admin = user.tipoUsuario === 1;
    const areaUsuario = admin ? "/pendentes" : professor ? "/meus-cursos" : "/area-candidato";

    // Navegação
    function navegar(rota: string) {
        navigate(rota);
        setMenuAberto(false);
        setCursosAberto(false);
    }

    // Logout
    function fazerLogout() {
        logout();
        navigate("/login");
        setMenuAberto(false);
        setCursosAberto(false);
    }

    return (
        <nav ref={navRef} className="bg-gray-800 text-white shadow-lg" onKeyDown={event => {
            if (event.key === "Escape" && (menuAberto || cursosAberto)) {
                (menuAberto ? menuButtonRef : cursosButtonRef).current?.focus();
                setMenuAberto(false);
                setCursosAberto(false);
            }
        }}>

            {/* BARRA PRINCIPAL */}

            <div className="flex justify-between items-center p-4 md:p-6 mx-auto">

                {/* LOGO */}

                <div className="shrink-0 text-xl md:text-2xl font-bold">
                    <button
                        onClick={() => navegar("/")}
                        aria-label="Início da IC Learn Platform"
                        className="hover:cursor-pointer"
                    >
                        <img src="/IC-LOGO2.png" alt="IC Learning Platform" className="h-14 w-auto object-contain md:h-20" />
                    </button>
                </div>

                {/* MENU DESKTOP */}

                <div className="hidden md:flex items-center gap-6">

                    {/* CURSOS */}

                    <div className="relative">

                        <button ref={cursosButtonRef} type="button" onClick={() => setCursosAberto(!cursosAberto)}
                            aria-expanded={cursosAberto} aria-controls="cursos-desktop"
                            className="flex min-h-11 items-center gap-2 hover:text-gray-300 transition">
                            <i className="bi bi-book"></i>
                            Cursos
                            <i className="bi bi-chevron-down text-xs"></i>
                        </button>

                        {/* SUBMENU */}

                        <div id="cursos-desktop" className={`${cursosAberto ? "" : "hidden"} absolute left-0 mt-2 w-56 bg-gray-700 text-gray-100 rounded-lg shadow-lg z-50`}>

                            {/* TODOS OS CURSOS */}

                            <button
                                onClick={() => navegar("/cursos")}
                                className="block w-full text-left px-4 py-3 hover:bg-gray-600"
                            >
                                <i className="bi bi-book-half"></i> Todos os Cursos
                            </button>

                            {/* PROFESSOR / ADMIN */}

                            {podeCriar && (
                                <>

                                    {/* MEUS CURSOS */}

                                    <button
                                        onClick={() => navegar("/meus-cursos")}
                                        className="block w-full text-left px-4 py-3 hover:bg-gray-600"
                                    >
                                        <i className="bi bi-journal-bookmark"></i> Meus Cursos
                                    </button>

                                    {/* PROPOR CURSO */}

                                    <button
                                        onClick={() => navegar("/criar-curso")}
                                        className="block w-full text-left px-4 py-3 hover:bg-gray-600"
                                    >
                                        <i className="bi bi-plus-square"></i> Propor Curso
                                    </button>

                                    {/* CRIAR MÓDULO */}

                                    <button
                                        onClick={() => navegar("/criar-modulo")}
                                        className="block w-full text-left px-4 py-3 hover:bg-gray-600"
                                    >
                                        <i className="bi bi-folder"></i> Criar Módulo
                                    </button>

                                    {/* CRIAR MATERIAL */}

                                    <button
                                        onClick={() => navegar("/criar-material")}
                                        className="block w-full text-left px-4 py-3 hover:bg-gray-600"
                                    >
                                        <i className="bi bi-file-earmark-text"></i> Criar Material
                                    </button>

                                    {/* CRIAR AVALIAÇÃO */}

                                    <button
                                        onClick={() => navegar("/criar-avaliacao")}
                                        className="block w-full text-left px-4 py-3 hover:bg-gray-600"
                                    >
                                        <i className="bi bi-clipboard2-plus"></i> Criar Avaliação
                                    </button>

                                </>
                            )}

                            {/* PROFESSOR */}

                            {professor && (
                                <>
                                    <hr className="border-gray-600" />

                                    <button
                                        onClick={() => navegar("/pendentes-prova")}
                                        className="block w-full text-left px-4 py-3 hover:bg-gray-600"
                                    >
                                        <i className="bi bi-clipboard2-check"></i> Solicitações de Provas
                                    </button>
                                </>
                            )}

                            {/* ADMIN */}

                            {admin && (
                                <>
                                    <hr className="border-gray-600" />

                                    <button
                                        onClick={() => navegar("/pendentes")}
                                        className="block w-full text-left px-4 py-3 hover:bg-gray-600"
                                    >
                                        <i className="bi bi-check-circle"></i> Aprovações
                                    </button>
                                </>
                            )}

                        </div>
                    </div>
                </div>

                {/* USUÁRIO DESKTOP */}

                <div className="hidden md:flex items-center">

                    {user.nome ? (

                        <div className="flex items-center gap-4">

                            <p className="font-light text-sm md:text-lg">
                                Bem vindo(a)
                            </p>

                            <button
                                onClick={() => navegar(areaUsuario)}
                                className="font-bold text-sm md:text-lg hover:text-gray-300 hover:cursor-pointer"
                            >
                                {user.nome}
                            </button>

                            <button
                                className="hover:text-red-500 transition px-4"
                                onClick={fazerLogout}
                            >
                                Sair
                            </button>

                        </div>

                    ) : (

                        <button
                            onClick={() => navegar("/login")}
                            className="hover:text-gray-300 hover:cursor-pointer"
                        >
                            Login
                        </button>

                    )}

                </div>

                {/* BOTÃO HAMBÚRGUER */}

                <button
                    ref={menuButtonRef}
                    onClick={() => setMenuAberto(!menuAberto)}
                    className="md:hidden min-h-11 min-w-11 text-2xl hover:text-gray-300 transition"
                    aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
                    aria-controls="navegacao-mobile"
                    aria-expanded={menuAberto}
                >
                    <i className={menuAberto ? "bi bi-x-lg" : "bi bi-list"}></i>
                </button>

            </div>

            {/* MENU MOBILE */}

            {menuAberto && (

                <div id="navegacao-mobile" className="md:hidden border-t border-gray-700 bg-gray-800">

                    {/* CURSOS */}

                    <button
                        onClick={() => setCursosAberto(!cursosAberto)}
                        aria-expanded={cursosAberto}
                        aria-controls="cursos-mobile"
                        className="w-full flex justify-between items-center px-5 py-4 hover:bg-gray-700 transition"
                    >

                        <span className="flex items-center gap-3">
                            <i className="bi bi-book"></i>
                            Cursos
                        </span>

                        <i className={cursosAberto ? "bi bi-chevron-up" : "bi bi-chevron-down"}></i>

                    </button>

                    {/* SUBMENU MOBILE */}

                    {cursosAberto && (

                        <div id="cursos-mobile" className="bg-gray-700">

                            {/* TODOS OS CURSOS */}

                            <button
                                onClick={() => navegar("/cursos")}
                                className="w-full text-left px-8 py-3 hover:bg-gray-600 transition"
                            >
                                <i className="bi bi-book-half"></i> Todos os Cursos
                            </button>

                            {/* PROFESSOR / ADMIN */}

                            {podeCriar && (
                                <>

                                    {/* MEUS CURSOS */}

                                    <button
                                        onClick={() => navegar("/meus-cursos")}
                                        className="w-full text-left px-8 py-3 hover:bg-gray-600 transition"
                                    >
                                        <i className="bi bi-journal-bookmark"></i> Meus Cursos
                                    </button>

                                    {/* PROPOR CURSO */}

                                    <button
                                        onClick={() => navegar("/criar-curso")}
                                        className="w-full text-left px-8 py-3 hover:bg-gray-600 transition"
                                    >
                                        <i className="bi bi-plus-square"></i> Propor Curso
                                    </button>

                                    {/* CRIAR MÓDULO */}

                                    <button
                                        onClick={() => navegar("/criar-modulo")}
                                        className="w-full text-left px-8 py-3 hover:bg-gray-600 transition"
                                    >
                                        <i className="bi bi-folder"></i> Criar Módulo
                                    </button>

                                    {/* CRIAR MATERIAL */}

                                    <button
                                        onClick={() => navegar("/criar-material")}
                                        className="w-full text-left px-8 py-3 hover:bg-gray-600 transition"
                                    >
                                        <i className="bi bi-file-earmark-text"></i> Criar Material
                                    </button>

                                    {/* CRIAR AVALIAÇÃO */}

                                    <button
                                        onClick={() => navegar("/criar-avaliacao")}
                                        className="w-full text-left px-8 py-3 hover:bg-gray-600 transition"
                                    >
                                        <i className="bi bi-clipboard2-plus"></i> Criar Avaliação
                                    </button>

                                </>
                            )}

                            {/* PROFESSOR */}

                            {professor && (
                                <>
                                    <hr className="border-gray-600" />

                                    <button
                                        onClick={() => navegar("/pendentes-prova")}
                                        className="w-full text-left px-8 py-3 hover:bg-gray-600 transition"
                                    >
                                        <i className="bi bi-clipboard2-check"></i> Solicitações de Provas
                                    </button>
                                </>
                            )}

                            {/* ADMIN */}

                            {admin && (
                                <>
                                    <hr className="border-gray-600" />

                                    <button
                                        onClick={() => navegar("/pendentes")}
                                        className="w-full text-left px-8 py-3 hover:bg-gray-600 transition"
                                    >
                                        <i className="bi bi-check-circle"></i> Aprovações
                                    </button>
                                </>
                            )}

                        </div>
                    )}

                    {/* USUÁRIO MOBILE */}

                    {user.nome ? (

                        <div className="border-t border-gray-700 px-5 py-4">

                            <div className="flex flex-col gap-3">

                                {/* USUÁRIO */}

                                <div>

                                    <p className="text-sm text-gray-400">
                                        Bem vindo(a)
                                    </p>

                                    <button
                                        onClick={() => navegar(areaUsuario)}
                                        className="font-bold hover:text-gray-300"
                                    >
                                        {user.nome}
                                    </button>

                                </div>

                                {/* SAIR */}

                                <button
                                    onClick={fazerLogout}
                                    className="flex items-center gap-2 text-left text-red-400 hover:text-red-300 transition"
                                >
                                    <i className="bi bi-box-arrow-right"></i>
                                    Sair
                                </button>

                            </div>

                        </div>

                    ) : (

                        /* LOGIN */

                        <button
                            onClick={() => navegar("/login")}
                            className="w-full text-left px-5 py-4 hover:bg-gray-700 transition"
                        >
                            <i className="bi bi-box-arrow-in-right"></i> Login
                        </button>

                    )}

                </div>
            )}

        </nav>
    );
}
