import api from "./axios";

export async function getRoles() {
  const { data } = await api.get("/admin/roles");
  return data;
}

export async function getDepartments() {
  const { data } = await api.get("/admin/departments");
  return data;
}

export async function getTeams() {
  const { data } = await api.get("/teams");
  return data;
}