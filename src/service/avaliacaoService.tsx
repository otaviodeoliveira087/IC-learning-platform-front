import api from "./api";

export const CreateAvaliacao = async (
    data: {
        ava_titulo: string;
        ava_tipo: string;
        ava_tempo_limite: number;
        proctoring: boolean;
        mod_id: number;
        questoes: { texto: string; alternativas: { texto: string; correta: boolean }[] }[];
    }
) => {

    const response =
        await api.post(
            "/avaliacao/register",
            data
        );

    return response.data;
};

export const BuscarAvaliacao = async (id: number) => {
    const response = await api.get(`/avaliacao/${id}`);
    return response.data;
};

export async function IniciarProva(avaId: number) {
    const { data } = await api.post(`/avaliacao/${avaId}/iniciar`);
    return data;
}

export async function AbrirTentativa(tentativaId: number) {
    const { data } = await api.post(`/avaliacao/tentativa/${tentativaId}/abrir`);
    return data;
}

export async function ResponderQuestao(tentativaId: number, que_id: number, alt_id: number) {
    const { data } = await api.post(`/avaliacao/tentativa/${tentativaId}/responder`, {
        que_id, alt_id,
    });
    return data;
}

export async function FinalizarTentativa(tentativaId: number) {
    const { data } = await api.post(`/avaliacao/tentativa/${tentativaId}/finalizar`);
    return data;
}
export async function BuscarTentativa(tentativaId: number) {
    const { data } = await api.get(
        `/avaliacao/tentativa/${tentativaId}`
    );

    return data;
}

export async function BuscarResultadoTentativa(
    tentativaId: number
) {

    const response = await api.get(
        `/avaliacao/resultado/${tentativaId}`
    );

    if (!response) {
        throw new Error(
            "Erro ao buscar resultado da tentativa"
        );
    }

    return response.data;

}

export async function SolicitarRevisao(tentativaId: number, justificativa: string) {

    const token = localStorage.getItem("token");

    const response = await api.post(
        `/avaliacao/tentativas/${tentativaId}/revisao`,
        { justificativa },
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    return response.data;
}

export async function BuscarQtdTentativas(avaliacaoId: number,) {
    const token = localStorage.getItem("token");

    const response = await api.get(`/avaliacao/tentativa/${avaliacaoId}/qtd-tentativas`,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        },
    );

    return response.data;
}

export async function BuscarSolicitacoesRevisaoProfessor() {

    const token = localStorage.getItem("token");

    const response = await api.get(
        "/avaliacao/revisoes/professor",
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    return response.data;
}

export async function AprovarSolicitacaoRevisao(
    revisaoId: number
) {

    const token = localStorage.getItem("token");

    const response = await api.post(
        `/avaliacao/revisoes/${revisaoId}/aprovar`,
        {},
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    return response.data;
}

export async function RejeitarSolicitacaoRevisao(
    revisaoId: number
) {

    const token = localStorage.getItem("token");

    const response = await api.post(
        `/avaliacao/revisoes/${revisaoId}/rejeitar`,
        {},
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    return response.data;
}
