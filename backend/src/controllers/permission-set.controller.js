
import permissionSetService from "../services/permission-set.service.js";

function handleError(res, error, fallbackMessage) {
  console.error(fallbackMessage, error);

  const clientErrors = [
    "Permission Set not found",
    "Permission Set name is required",
    "Permission Set name already exists",
    "Select at least one permission",
    "Duplicate permissions are not allowed",
    "One or more permissions are invalid or inactive",
    "permissionSetIds must be an array",
    "Duplicate Permission Set assignments are not allowed",
    "User not found",
  ];

  const isClientError = clientErrors.includes(error.message);

  return res.status(isClientError ? 400 : 500).json({
    message: isClientError ? error.message : fallbackMessage,
  });
}

export const getPermissionModules = async (req, res) => {
  try {
    const result = await permissionSetService.getModules();
    return res.json(result);
  } catch (error) {
    return handleError(res, error, "Unable to load permission modules");
  }
};

export const getPermissionSets = async (req, res) => {
  try {
    const result = await permissionSetService.getAll();
    return res.json(result);
  } catch (error) {
    return handleError(res, error, "Unable to load Permission Sets");
  }
};

export const getPermissionSet = async (req, res) => {
  try {
    const result = await permissionSetService.getById(req.params.id);
    return res.json(result);
  } catch (error) {
    return handleError(res, error, "Unable to load Permission Set");
  }
};

export const createPermissionSet = async (req, res) => {
  try {
    const result = await permissionSetService.create(req.body, req.user);
    return res.status(201).json(result);
  } catch (error) {
    return handleError(res, error, "Unable to create Permission Set");
  }
};

export const updatePermissionSet = async (req, res) => {
  try {
    const result = await permissionSetService.update(
      req.params.id,
      req.body,
      req.user
    );
    return res.json(result);
  } catch (error) {
    return handleError(res, error, "Unable to update Permission Set");
  }
};

export const assignPermissionSetsToUser = async (req, res) => {
  try {
    const result = await permissionSetService.assignToUser(
      req.params.userId,
      req.body,
      req.user
    );
    return res.json(result);
  } catch (error) {
    return handleError(res, error, "Unable to assign Permission Sets");
  }
};

export const getUserPermissionSets = async (req, res) => {
  try {
    const result = await permissionSetService.getUserAssignments(
      req.params.userId
    );
    return res.json(result);
  } catch (error) {
    return handleError(res, error, "Unable to load user Permission Sets");
  }
};
