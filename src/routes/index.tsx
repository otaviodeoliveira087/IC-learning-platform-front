// src/routes/index.tsx
import { useLayoutEffect } from "react";
import { Routes, Route, HashRouter, useLocation } from "react-router-dom";
import PrepararCurso from "../pages/PrepararCurso";
import Home from "../pages/Home";
import Register from "../pages/Register";
import Login from "../pages/Login";
import Cursos from "../pages/Cursos";
import CriarCurso from "../pages/ProporCurso";
import DetalheCurso from "../pages/DetalheCurso";
import CriarModulo from "../pages/CriarModulo";
import CriarMaterial from "../pages/CriarMaterial";
import AreaCandidato from "../pages/AreaCandidato";
import RegisterProfessor from "../pages/RegisterProfessor";
import UsuariosPendentes from "../pages/Pendentes";
import MeusCursos from "../pages/MeusCursos";
import CriarAvaliacao from "../pages/CriarAvaliacao";
import Avaliacao from "../pages/Avaliacao";
import ResultadoAvaliacao from "../pages/ResultadoAvaliacao";
import SolicitacaoProva from "../pages/SolicitacaoProva";

function ReiniciarRolagem() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}

export default function AppRoutes() {
  return (
    <HashRouter>
      <ReiniciarRolagem />
      <Routes>
        <Route path="/preparar-curso" element={<PrepararCurso />} />
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cursos" element={<Cursos />} />
        <Route path="/criar-curso" element={<CriarCurso />} />
        <Route path="/detalhe-curso" element={<DetalheCurso />} />
        <Route path="/criar-modulo" element={<CriarModulo />} />
        <Route path="/criar-material" element={<CriarMaterial />} />
        <Route path="/area-candidato" element={<AreaCandidato />} />
        <Route path="/register-professor" element={<RegisterProfessor />} />
        <Route path="/pendentes" element={<UsuariosPendentes />} />
        <Route path="/meus-cursos" element={<MeusCursos />} />
        <Route path="/criar-avaliacao" element={<CriarAvaliacao />} />
        <Route path="/avaliacao/:tentativaId" element={<Avaliacao />} />
        <Route path="/resultado/:id" element={<ResultadoAvaliacao />} />
        <Route path="/pendentes-prova" element={<SolicitacaoProva />} />
      </Routes>
    </HashRouter>
  );
}
