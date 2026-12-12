import api from "./api";

export const GetCursos =
    async () => {

        const response =
            await api.get(
                "/curso/all"
            );

        if (!Array.isArray(response.data)) {
            throw new Error("A API não retornou uma lista de cursos");
        }

        return response.data;
    };

export const GetCursosPorUsuario =
    async () => {

        const response =
            await api.get(
                "/curso/por-usuario/me"
            );

        if (!Array.isArray(response.data)) {
            throw new Error("A API não retornou os cursos do professor");
        }

        return response.data;
    };

export const GetCursosPendentes =
    async () => {

        const response =
            await api.get(
                "/curso/pendentes"
            );

        return response.data;
    };

export const AprovarCurso =
    async (
        id: number
    ) => {

        const response =
            await api.patch(
                `/curso/aprovar/${id}`
            );

        return response.data;
    };

export const RejeitarCurso =
    async (
        id: number
    ) => {

        const response =
            await api.patch(
                `/curso/rejeitar/${id}`
            );

        return response.data;
    };

export const GetCursoId =
    async (
        id: string
    ) => {

        const response =
            await api.get(
                `/curso/${id}`
            );

        return response.data;
    };

export const CreateCurso = async (
    formData: { cur_titulo: string; cur_carga_horaria: number; cur_modulos_propostos: { resumo: string }[] }
) => {
    const response = await api.post(
        "/curso/register",
        formData
    );

    return response.data;
};

export const BuscaCursoPorTitulo = async (titulo: string) => {

    const response =
        await api.get(
            `/curso/titulo/${encodeURIComponent(titulo)}`
        );

    return response.data;
}

export const AtualizarCapa = async (id: number, data: FormData) => (await api.patch(`/curso/${id}/capa`, data)).data;
export const PublicarCurso = async (id: number) => (await api.patch(`/curso/${id}/publicar`)).data;
