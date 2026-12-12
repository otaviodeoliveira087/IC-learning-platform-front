
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
            const token = localStorage.getItem("token");
            const authorization = error.config?.headers?.Authorization;
            const loginOuCadastro = /^\/?auth\/(login|register)(?:[/?]|$)/.test(error.config?.url ?? "");
            // Uma resposta antiga nao pode encerrar uma nova sessao ja iniciada.
            if (token && authorization === `Bearer ${token}` && !loginOuCadastro) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                window.location.hash = "/login?session=expired";
            }
        }
        return Promise.reject(error);
    },
);

export default api;
