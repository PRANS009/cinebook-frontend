import axios from "axios";

const rawApiUrl = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
const baseURL = rawApiUrl
  ? rawApiUrl.endsWith("/api")
    ? rawApiUrl
    : rawApiUrl + "/api"
  : "/api";

export const api = axios.create({
  baseURL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("cinebook-token");
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
});

api.interceptors.response.use(
  (r) => r.data.data,
  (error) => {
    const token = sessionStorage.getItem("cinebook-token");
    if (
      error.response?.status === 401 &&
      token &&
      error.config?.url !== "/auth/login" &&
      error.config?.headers?.Authorization === "Bearer " + token
    ) {
      window.dispatchEvent(new Event("session-expired"));
    }
    return Promise.reject(
      Object.assign(
        new Error(
          error.response?.data?.message ||
            "Cannot reach CineBook. Check your connection and try again.",
        ),
        { status: error.response?.status },
      ),
    );
  },
);
