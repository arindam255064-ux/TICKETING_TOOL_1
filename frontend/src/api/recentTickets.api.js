import api from "./axios";

export const getRecentTickets = async () => {
  const response = await api.get("/dashboard/recent");
  return response.data;
};