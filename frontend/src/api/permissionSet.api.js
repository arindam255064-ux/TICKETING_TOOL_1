
import api from "./axios";

// Load active permission modules and their permissions
export const getPermissionModules = async () => {
  const { data } = await api.get("/permission-sets/modules");
  return data;
};

// Load all Permission Sets
export const getPermissionSets = async () => {
  const { data } = await api.get("/permission-sets");
  return data;
};

// Load one Permission Set
export const getPermissionSet = async (id) => {
  const { data } = await api.get(`/permission-sets/${id}`);
  return data;
};

// Create a Permission Set
export const createPermissionSet = async (payload) => {
  const { data } = await api.post("/permission-sets", payload);
  return data;
};

// Update a Permission Set
export const updatePermissionSet = async (id, payload) => {
  const { data } = await api.put(`/permission-sets/${id}`, payload);
  return data;
};

// Load a user's Permission Set assignments
export const getUserPermissionSets = async (userId) => {
  const { data } = await api.get(`/permission-sets/users/${userId}`);
  return data;
};

// Assign multiple Permission Sets to a user
export const assignPermissionSetsToUser = async (userId, permissionSetIds) => {
  const { data } = await api.put(`/permission-sets/users/${userId}`, {
    permissionSetIds,
  });
  return data;
};
