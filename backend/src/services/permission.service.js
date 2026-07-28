import permissionRepository from "../repositories/permission.repository.js";
import { audit } from "./audit.service.js";

class PermissionService {

  async createPermission(body, currentUser) {

    const {
      name,
      description,
    } = body;

    if (!name?.trim()) {
      throw new Error(
        "Permission name is required"
      );
    }

    const existing =
      await permissionRepository.findByName(
        name.trim()
      );

    if (existing) {
      throw new Error(
        "Permission already exists"
      );
    }

    const permission =
      await permissionRepository.create({
        name: name.trim().toLowerCase(),
        description:
          description?.trim() || null,
      });

    await audit(
      currentUser.id,
      "CREATE_PERMISSION",
      "PERMISSION",
      permission.id,
      {
        permissionName:
          permission.name,
      }
    );

    return permission;

  }

  async getAllPermissions() {
  return permissionRepository.findAll();
}

async getPermissionDetails(id) {

  const permission =
    await permissionRepository.getDetails(id);

  if (!permission) {
    throw new Error("Permission not found");
  }

  return {
    id: permission.id,
    name: permission.name,
    description: permission.description,
    active: permission.active,
    roles: permission.rolePermissions.map(rp => ({
      id: rp.role.id,
      name: rp.role.name,
      description: rp.role.description,
    })),
    totalRoles: permission._count.rolePermissions,
  };

}

async updatePermission(id, body, currentUser) {

  const permission =
    await permissionRepository.findById(id);

  if (!permission) {
    throw new Error("Permission not found");
  }

  const existing =
    await permissionRepository.findByName(
      body.name.trim()
    );

  if (
    existing &&
    existing.id !== id
  ) {
    throw new Error("Permission already exists");
  }

  const updated =
    await permissionRepository.update(id, {
      name: body.name.trim(),
      description: body.description?.trim() || null,
    });

  await audit(
    currentUser.id,
    "UPDATE_PERMISSION",
    "PERMISSION",
    id,
    {
      oldName: permission.name,
      newName: updated.name,
    }
  );

  return updated;

}

async deactivatePermission(id, currentUser) {

  const permission =
    await permissionRepository.findById(id);

  if (!permission) {
    throw new Error("Permission not found");
  }

  if (!permission.active) {
    throw new Error("Permission already inactive");
  }

  const count =
    await permissionRepository.countRoles(id);

  if (count > 0) {
    throw new Error(
      "Permission is assigned to one or more roles"
    );
  }

  await permissionRepository.deactivate(id);

  await audit(
    currentUser.id,
    "DEACTIVATE_PERMISSION",
    "PERMISSION",
    id,
    {
      permissionName: permission.name,
    }
  );

}

}

export default new PermissionService();