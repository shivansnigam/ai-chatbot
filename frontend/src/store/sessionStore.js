import { create } from "zustand";

export const useSessionStore = create((set) => ({
  currentSessionId: null,
  setSession: (id) => set({ currentSessionId: id }),
}));
