import api from "./axios";

export const getDepartments = async () => {
  const { data } = await api.get("/admin/departments");
  return data;
};

export const getDepartment = async (id) => {
  const { data } = await api.get(
    `/admin/departments/${id}`
  );
  return data;
};

export const createDepartment = async (payload) => {
  const { data } = await api.post(
    "/admin/departments",
    payload
  );
  return data;
};

export const updateDepartment = async (id, payload) => {
  const { data } = await api.patch(
    `/admin/departments/${id}`,
    payload
  );
  return data;
};

export const deactivateDepartment = async (id) => {
  const { data } = await api.delete(
    `/admin/departments/${id}`
  );
  return data;
};

export const activateDepartment = async (id) => {
  const { data } = await api.patch(
    `/admin/departments/${id}/activate`
  );
  return data;
};