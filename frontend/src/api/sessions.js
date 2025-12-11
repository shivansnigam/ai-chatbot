import api from "./client";

export const createSession = async () => {
  const res = await api.post("/api/session/create");
  return res.data;
};

export const listSessions = async () => {
  const res = await api.get("/api/session/list");
  return res.data.sessions;
};
