import { create } from "zustand";
import { apiPost, apiGet } from "../api";

export const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  loading: false,
  error: null,

  // Initiera från localStorage när appen startar
  init: () => {
    const token = localStorage.getItem("token");
    const user  = localStorage.getItem("user");
    if (token && user) {
      set({ token, user: JSON.parse(user) });
    }
  },

  register: async ({ username, email, password }) => {
    set({ loading: true, error: null });
    try {
      const data = await apiPost("/api/auth/register", { username, email, password });
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      set({ token: data.token, user: data.user, loading: false });
      return true;
    } catch (e) {
      set({ error: e.message, loading: false });
      return false;
    }
  },

  login: async ({ email, password }) => {
    set({ loading: true, error: null });
    try {
      const data = await apiPost("/api/auth/login", { email, password });
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      set({ token: data.token, user: data.user, loading: false });
      return true;
    } catch (e) {
      set({ error: e.message, loading: false });
      return false;
    }
  },

  fetchMe: async () => {
    const { token } = get();
    if (!token) return;
    try {
      const data = await apiGet("/api/auth/me", token);
      localStorage.setItem("user", JSON.stringify(data.user));
      set({ user: data.user });
    } catch (e) {
      get().logout(); // ogiltig token → logga ut
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    set({ token: null, user: null, error: null });
  },
}));
