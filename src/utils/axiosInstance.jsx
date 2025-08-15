import axios from "axios";
import Cookies from "js-cookie";

const base_url = import.meta.env.VITE_REACT_APP_API_LINK_VLEARNED;

const axiosInstance = axios.create({
    baseURL: base_url,
    withCredentials: true, // Enable sending cookies with cross-origin requests
});

// Add request interceptor to attach token
axiosInstance.interceptors.request.use(
    (config) => {
        const token = Cookies.get("access_token");
        if (token) {
            config.headers["Authorization"] = `Bearer ${token}`;
        }

        // Only set `Content-Type: application/json` if not sending FormData
        if (!(config.data instanceof FormData)) {
            config.headers["Content-Type"] = "application/json";
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default axiosInstance;
