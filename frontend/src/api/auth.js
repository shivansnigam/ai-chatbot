import api from "./client";

export const registerUser = async ({ name, email, password }) => {
  const res = await api.post("/api/auth/register", { name, email, password });
  return res.data;
};

export const loginUser = async ({ email, password }) => {
  const res = await api.post("/api/auth/login", { email, password });
  return res.data;
};
