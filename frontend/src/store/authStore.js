import { create } from "zustand";
import Cookies from "js-cookie";

export const useAuthStore = create((set) => ({
  userId: null,
  token: Cookies.get("token") || null,
  isAuthenticated: !!Cookies.get("token"),

  login: ({ token, user_id }) => {
    Cookies.set("token", token, { sameSite: "Lax" });
    set({ token, userId: user_id, isAuthenticated: true });
  },

  logout: () => {
    Cookies.remove("token");
    set({ token: null, userId: null, isAuthenticated: false });
  },
}));
