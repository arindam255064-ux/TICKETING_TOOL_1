
import permissionSetRepository from "../repositories/permission-set.repository.js";
import { audit } from "./audit.service.js";

class PermissionSetService {
  async getModules() {
    return permissionSetRepository.getModules();
  }

  async getAll() {
    return permissionSetRepository.findAll();
  }

  async getById(id) {
    const permissionSet = await permissionSetRepository.findById(id);

    if (!permissionSet) {
      throw new Error("Permission Set not found");
    }

    return permissionSet;
  }

  async create(body, currentUser) {
    const name = body.name?.trim();
    const description = body.description?.trim() || null;
    const permissionIds = body.permissionIds;

    if (!name) {
      throw new Error("Permission Set name is required");
    }

    if (!Array.isArray(permissionIds) || permissionIds.length === 0) {
      throw new Error("Select at least one permission");
    }

    if (new Set(permissionIds).size !== permissionIds.length) {
      throw new Error("Duplicate permissions are not allowed");
    }

    const existing = await permissionSetRepository.findByName(name);

    if (existing) {
      throw new Error("Permission Set name already exists");
    }

    const modules = await permissionSetRepository.getModules();
    const availableIds = new Set(
      modules.flatMap((module) => module.permissions.map((permission) => permission.id))
    );

    if (!permissionIds.every((id) => availableIds.has(id))) {
      throw new Error("One or more permissions are invalid or inactive");
    }

    const permissionSet = await permissionSetRepository.create(
      name,
      description,
      permissionIds
    );

    await audit(
      currentUser.id,
      "CREATE_PERMISSION_SET",
      "PERMISSION_SET",
      permissionSet.id,
      { name, permissionIds }
    );

    return permissionSet;
  }

  async update(id, body, currentUser) {
    const existing = await permissionSetRepository.findById(id);

    if (!existing) {
      throw new Error("Permission Set not found");
    }

    const name = body.name?.trim();
    const description = body.description?.trim() || null;
    const permissionIds = body.permissionIds;

    if (!name) {
      throw new Error("Permission Set name is required");
    }

    if (!Array.isArray(permissionIds) || permissionIds.length === 0) {
      throw new Error("Select at least one permission");
    }

    if (new Set(permissionIds).size !== permissionIds.length) {
      throw new Error("Duplicate permissions are not allowed");
    }

    const duplicate = await permissionSetRepository.findByName(name);

    if (duplicate && duplicate.id !== id) {
      throw new Error("Permission Set name already exists");
    }

    const modules = await permissionSetRepository.getModules();
    const availableIds = new Set(
      modules.flatMap((module) => module.permissions.map((permission) => permission.id))
    );

    if (!permissionIds.every((permissionId) => availableIds.has(permissionId))) {
      throw new Error("One or more permissions are invalid or inactive");
    }

    const updated = await permissionSetRepository.update(
      id,
      name,
      description,
      permissionIds
    );

    await audit(
      currentUser.id,
      "UPDATE_PERMISSION_SET",
      "PERMISSION_SET",
      id,
      {
        oldName: existing.name,
        newName: name,
        permissionIds,
      }
    );

    return updated;
  }

  async assignToUser(userId, body, currentUser) {
    const permissionSetIds = body.permissionSetIds;

    if (!Array.isArray(permissionSetIds)) {
      throw new Error("permissionSetIds must be an array");
    }

    if (new Set(permissionSetIds).size !== permissionSetIds.length) {
      throw new Error("Duplicate Permission Set assignments are not allowed");
    }

    const user = await permissionSetRepository.getUserAssignments(userId);

    if (!user) {
      throw new Error("User not found");
    }

    const allSets = await permissionSetRepository.findAll();
    const activeSetIds = new Set(
      allSets.filter((set) => set.active).map((set) => set.id)
    );

    if (!permissionSetIds.every((id) => activeSetIds.has(id))) {
      throw new Error("One or more Permission Sets are invalid or inactive");
    }

    const assignments = await permissionSetRepository.replaceUserAssignments(
      userId,
      permissionSetIds
    );

    await audit(
      currentUser.id,
      "ASSIGN_USER_PERMISSION_SETS",
      "USER",
      userId,
      { permissionSetIds }
    );

    return assignments;
  }

  async getUserAssignments(userId) {
    const user = await permissionSetRepository.getUserAssignments(userId);

    if (!user) {
      throw new Error("User not found");
    }

    const effectivePermissions = new Map();

    for (const assignment of user.permissionSets) {
      const set = assignment.permissionSet;

      if (!set?.active) continue;

      for (const item of set.permissions) {
        const permission = item.permission;

        if (permission?.active) {
          effectivePermissions.set(permission.id, permission);
        }
      }
    }

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      permissionSets: user.permissionSets.map((item) => ({
        id: item.permissionSet.id,
        name: item.permissionSet.name,
        active: item.permissionSet.active,
      })),
      effectivePermissions: Array.from(effectivePermissions.values()),
    };
  }
}

export default new PermissionSetService();
