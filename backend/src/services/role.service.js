
import roleRepository from "../repositories/role.repository.js";
import { audit } from "./audit.service.js";

class RoleService {

  async createRole(body, currentUser) {
    const {
      name,
      description,
      permissionIds = [],
    } = body;

    if (!name?.trim()) {
      throw new Error("Role name is required");
    }

    if (!Array.isArray(permissionIds)) {
      throw new Error("permissionIds must be an array");
    }

    const normalizedName = name.trim().toUpperCase();
    const uniquePermissionIds = [...new Set(permissionIds)];

    if (uniquePermissionIds.length !== permissionIds.length) {
      throw new Error("Duplicate permission IDs are not allowed");
    }

    const existing = await roleRepository.findByName(normalizedName);

    if (existing) {
      throw new Error("Role already exists");
    }

    const role = await roleRepository.createWithPermissions(
      {
        name: normalizedName,
        description: description?.trim() || null,
      },
      uniquePermissionIds
    );

    await audit(
      currentUser.id,
      "CREATE_ROLE",
      "ROLE",
      role.id,
      {
        roleName: role.name,
        permissionIds: uniquePermissionIds,
      }
    );

    return role;
  }

  async getAllRoles() {
    return roleRepository.findAll();
  }

  async getRoleDetails(id) {
    const role = await roleRepository.getDetails(id);

    if (!role) {
      throw new Error("Role not found");
    }

    return role;
  }

  async updateRole(id, body, currentUser) {
    const role = await roleRepository.getDetails(id);

    if (!role) {
      throw new Error("Role not found");
    }

    const data = {};

    if (body.name !== undefined) {
      if (!body.name?.trim()) {
        throw new Error("Role name cannot be empty");
      }

      const normalizedName = body.name.trim().toUpperCase();
      const existing = await roleRepository.findByName(normalizedName);

      if (existing && existing.id !== id) {
        throw new Error("Role already exists");
      }

      data.name = normalizedName;
    }

    if (body.description !== undefined) {
      data.description = body.description?.trim() || null;
    }

    let permissionIds;

    if (body.permissionIds !== undefined) {
      if (!Array.isArray(body.permissionIds)) {
        throw new Error("permissionIds must be an array");
      }

      permissionIds = [...new Set(body.permissionIds)];

      if (permissionIds.length !== body.permissionIds.length) {
        throw new Error("Duplicate permission IDs are not allowed");
      }
    }

    if (
      Object.keys(data).length === 0 &&
      permissionIds === undefined
    ) {
      throw new Error("No changes provided");
    }

    const updated = await roleRepository.updateWithPermissions(
      id,
      data,
      permissionIds
    );

    await audit(
      currentUser.id,
      "UPDATE_ROLE",
      "ROLE",
      id,
      {
        oldName: role.name,
        newName: updated.name,
        previousPermissionIds: role.permissions.map(
          (rp) => rp.permissionId
        ),
        newPermissionIds: permissionIds,
      }
    );

    return updated;
  }

  async deactivateRole(id, currentUser) {
    const role = await roleRepository.findById(id);

    if (!role) {
      throw new Error("Role not found");
    }

    if (!role.active) {
      throw new Error("Role already inactive");
    }

    const users = await roleRepository.countUsers(id);

    if (users > 0) {
      throw new Error(
        "Cannot deactivate role assigned to users"
      );
    }

    await roleRepository.deactivate(id);

    await audit(
      currentUser.id,
      "DEACTIVATE_ROLE",
      "ROLE",
      id,
      {
        roleName: role.name,
      }
    );
  }
}

export default new RoleService();
