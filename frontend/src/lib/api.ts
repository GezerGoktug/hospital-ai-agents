import axios from "axios"

const api = axios.create({
    baseURL: import.meta.env.VITE_REACT_API_URL,
    withCredentials: true
})


api.interceptors.response.use(
    (response) => response.data
);

export default api;