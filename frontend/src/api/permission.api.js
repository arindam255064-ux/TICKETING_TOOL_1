
import api from "./axios";

// Get all active permissions
export const getPermissions = async () => {
  const response = await api.get("/admin/permissions");
  return response.data;
};

// Get permission details
export const getPermissionDetails = async (id) => {
  const response = await api.get(`/admin/permissions/${id}`);
  return response.data;
};

// Create permission
export const createPermission = async (data) => {
  const response = await api.post("/admin/permissions", data);
  return response.data;
};

// Update permission
export const updatePermission = async (id, data) => {
  const response = await api.patch(`/admin/permissions/${id}`, data);
  return response.data;
};

// Deactivate permission
export const deactivatePermission = async (id) => {
  const response = await api.delete(`/admin/permissions/${id}`);
  return response.data;
};
