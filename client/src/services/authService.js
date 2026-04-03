import api, { authHeaders } from "./api";

export const registerUser = async (payload) => {
  const { data } = await api.post("/auth/register", payload);
  return data;
};

export const loginUser = async (payload) => {
  const { data } = await api.post("/auth/login", payload);
  return data;
};

export const getMe = async (token) => {
  const { data } = await api.get("/auth/me", authHeaders(token));
  return data;
};
