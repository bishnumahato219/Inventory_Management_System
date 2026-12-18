import axios from "axios";

export const API_ORIGIN = (
  import.meta.env.VITE_API_URL ||
  "https://inventory-management-system-ftg8.onrender.com"
).replace(/\/+$/, "");

const API = axios.create({
  baseURL: `${API_ORIGIN}/api`,
});

// Automatically add the token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle expired/invalid tokens consistently
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem("token")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      const publicPaths = ["/", "/login", "/register", "/forgot-password"];
      if (!publicPaths.includes(window.location.pathname)) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default API;