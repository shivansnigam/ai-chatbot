import api from "./client";

export const sendChatMessage = async ({ sessionId, message }) => {
  const res = await api.post("/api/chat/respond", {
    session_id: sessionId,
    message,
  });
  return res.data;
};
