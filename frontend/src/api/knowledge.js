import api from "./client";

export const addKnowledge = async ({ title, content, tags }) => {
  const res = await api.post("/api/knowledge", {
    title,
    content,
    tags,
  });
  return res.data;
};

export const listKnowledge = async (q = "") => {
  const res = await api.get("/api/knowledge", {
    params: q ? { q } : {},
  });
  return res.data;
};
