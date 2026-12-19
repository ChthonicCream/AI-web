// src/api/axios.ts
import axios from "axios";
import { useAuthStore } from "@/store/slices/auth.slice";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

let refreshPromise: Promise<string | null> | null = null;

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor with automatic HttpOnly refresh-token rotation
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error?.config;
    const url: string = original?.url || "";
    const isAuthRoute =
      url.includes("/auth/login") ||
      url.includes("/auth/register") ||
      url.includes("/auth/refresh") ||
      url.includes("/auth/logout") ||
      url.includes("/auth/otp/verify") ||
      url.includes("/auth/magic-link/verify");

    if (error.response?.status === 401 && original && !original._retry && !isAuthRoute) {
      original._retry = true;
      if (!refreshPromise) {
        refreshPromise = axios
          .post(
            `${process.env.NEXT_PUBLIC_API_URL || ""}/auth/refresh`,
            {},
            { withCredentials: true },
          )
          .then((res) => {
            const nextToken = res.data?.accessToken;
            const nextUser = res.data?.user;
            if (nextToken && nextUser) {
              useAuthStore.getState().setAuth(nextUser, nextToken);
              return nextToken as string;
            }
            return null;
          })
          .catch(() => null)
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newToken = await refreshPromise;
      if (newToken) {
        original.headers = original.headers || {};
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      }
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  },
);

export default api;
