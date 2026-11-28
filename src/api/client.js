import axios from "axios";

export const API_ORIGIN = import.meta.env.VITE_API_ORIGIN || "http://localhost:5000";

const api = axios.create({ baseURL: `${API_ORIGIN}/api` });

// Attach the login token to every request when signed in.
api.interceptors.request.use((config) => {
  try {
    const user = JSON.parse(localStorage.getItem("aurelle_user") || "null");
    if (user?.token) config.headers.Authorization = `Bearer ${user.token}`;
  } catch {
    /* ignore broken storage */
  }
  return config;
});

// "/uploads/abc.jpg" -> full backend URL. Full URLs pass through unchanged.
export const imageUrl = (p) => (!p ? "" : /^https?:\/\//.test(p) ? p : `${API_ORIGIN}${p}`);

export const errMsg = (e) => e?.response?.data?.message || e?.message || "Something went wrong";

export default api;
