import api from "./axios";

export const getUsers = async () => {
  const { data } = await api.get("/admin/users");
  return data;
};

export const getUser = async (id) => {
  const { data } = await api.get(`/admin/users/${id}`);
  return data;
};

export const createUser = async (payload) => {
  const { data } = await api.post("/admin/accounts", payload);
  return data;
};

export const updateUser = async (id, payload) => {
  const { data } = await api.patch(
    `/admin/users/${id}`,
    payload
  );
  return data;
};

export const deactivateUser = async (id) => {
  const { data } = await api.delete(
    `/admin/users/${id}`
  );
  return data;
};

export const activateUser = async (id) => {
  const { data } = await api.patch(
    `/admin/users/${id}/activate`
  );

  return data;
};

export const resetPassword = async (
  id,
  password
) => {
  const { data } = await api.patch(
    `/admin/users/${id}/password`,
    {
      password,
    }
  );

  return data;
};