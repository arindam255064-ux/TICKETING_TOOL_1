
import api from "./axios";

// Get all roles
export const getRoles = async () => {
  const response = await api.get("/admin/roles");
  return response.data;
};

// Get role details
export const getRole = async (id) => {
  const response = await api.get(`/admin/roles/${id}`);
  return response.data;
};

// Create role
export const createRole = async (data) => {
  const response = await api.post("/admin/roles", data);
  return response.data;
};

// Update role
export const updateRole = async (id, data) => {
  const response = await api.patch(`/admin/roles/${id}`, data);
  return response.data;
};

// Deactivate role
export const deactivateRole = async (id) => {
  const response = await api.delete(`/admin/roles/${id}`);
  return response.data;
};

// Get permissions assigned to a role
export const getRolePermissions = async (id) => {
  const response = await api.get(`/admin/roles/${id}/permissions`);
  return response.data;
};

// Assign permissions to a role
export const assignRolePermissions = async (id, permissionIds) => {
  const response = await api.put(`/admin/roles/${id}/permissions`, {
    permissionIds,
  });
  return response.data;
};
