import rolePermissionRepository from "../repositories/role-permission.repository.js";
import { audit } from "./audit.service.js";
import userRepository from "../repositories/user.repository.js";
class RolePermissionService {

  async assignPermissions(roleId, body, currentUser) {

    const role =
      await rolePermissionRepository.findRole(roleId);

    if (!role) {
      throw new Error("Role not found");
    }

    const permissionIds =
      body.permissionIds || [];

    const permissions =
      await rolePermissionRepository.findPermissions(
        permissionIds
      );

    if (permissions.length !== permissionIds.length) {
      throw new Error(
        "One or more permissions are invalid"
      );
    }

    await rolePermissionRepository.replacePermissions(
      roleId,
      permissionIds
    );

    await audit(
      currentUser.id,
      "ASSIGN_ROLE_PERMISSIONS",
      "ROLE",
      roleId,
      {
        permissionIds,
      }
    );

  }

  async getPermissions(roleId) {

    const role =
      await rolePermissionRepository.getRolePermissions(
        roleId
      );

    if (!role) {
      throw new Error("Role not found");
    }

    return {
  id: role.id,
  name: role.name,
  description: role.description,
  active: role.active,
  permissions: role.permissions.map(rp => rp.permission),
};

  }



async getMyPermissions(userId) {
  const user = await userRepository.getUserPermissions(userId);

  if (!user) {
    throw new Error("User not found");
  }

  if (user.status !== "ACTIVE") {
    throw new Error("User account is inactive or locked");
  }

  const effectivePermissions = new Map();
  const assignedPermissionSets = [];

  for (const assignment of user.permissionSets || []) {
    const permissionSet = assignment.permissionSet;

    if (!permissionSet || !permissionSet.active) {
      continue;
    }

    assignedPermissionSets.push({
      id: permissionSet.id,
      name: permissionSet.name,
      description: permissionSet.description,
    });

    for (const item of permissionSet.permissions || []) {
      const permission = item.permission;

      if (
        permission &&
        permission.active &&
        (!permission.module || permission.module.active)
      ) {
        effectivePermissions.set(permission.id, permission);
      }
    }
  }

  return {
    role: user.role
      ? {
          id: user.role.id,
          name: user.role.name,
          description: user.role.description,
        }
      : null,

    permissionSets: assignedPermissionSets,

    permissions: Array.from(effectivePermissions.values()),
  };
}


}

export default new RolePermissionService();