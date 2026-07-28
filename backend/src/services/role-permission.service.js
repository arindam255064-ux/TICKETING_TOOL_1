import rolePermissionRepository from "../repositories/role-permission.repository.js";
import { audit } from "./audit.service.js";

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

}

export default new RolePermissionService();