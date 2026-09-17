import type { IError } from "@/types/common.types"
import axios from "axios"

const api = axios.create({
    baseURL: import.meta.env.VITE_REACT_API_URL,
    withCredentials: true
})


api.interceptors.response.use(
    (response) => response.data,
    async (error: IError) => {
        if (error.response && error.response.data instanceof ReadableStream) {
            try {
                error.response.data = await new Response(error.response.data).json();
            } catch {
                error.response.data = {
                    error: {
                        createdAt: new Date(),
                        errorMessage: "An error occurred while parsing the stream",
                        hostName: typeof window !== 'undefined' ? window.location.hostname : "unknown",
                        path: error.config?.url || ""
                    }
                };
            }
        }
        return Promise.reject(error);
    }
);

export default api;