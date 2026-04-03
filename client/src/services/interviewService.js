import api, { authHeaders } from "./api";

export const startInterviewSession = async (token, payload) => {
  const { data } = await api.post("/interview/start", payload, authHeaders(token));
  return data;
};

export const launchInterviewSession = async (token, sessionId) => {
  const { data } = await api.post(`/interview/launch/${sessionId}`, {}, authHeaders(token));
  return data;
};

export const getInterviewSessionState = async (token, sessionId) => {
  const { data } = await api.get(`/interview/session/${sessionId}`, authHeaders(token));
  return data;
};

export const sendRealtimeAnswer = async (token, payload) => {
  const { data } = await api.post("/interview/realtime", payload, authHeaders(token));
  return data;
};

export const submitInterviewAnswer = async (token, payload) => {
  const { data } = await api.post("/interview/answer", payload, authHeaders(token));
  return data;
};

export const getInterviewReport = async (token, id) => {
  const { data } = await api.get(`/interview/report/${id}`, authHeaders(token));
  return data;
};

export const getInterviewHistory = async (token) => {
  const { data } = await api.get("/interview/history", authHeaders(token));
  return data;
};
