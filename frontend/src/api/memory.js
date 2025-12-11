import api from "./client";

export const fetchMemory = async (sessionId) => {
  const res = await api.get("/api/memory", {
    params: { session_id: sessionId },
  });
  return res.data;
};

export const appendMemory = async ({ sessionId, messages }) => {
  const res = await api.post("/api/memory", {
    session_id: sessionId,
    messages,
  });
  return res.data;
};

export const clearMemory = async (sessionId) => {
  const res = await api.delete("/api/memory", {
    data: { session_id: sessionId },
  });
  return res.data;
};
