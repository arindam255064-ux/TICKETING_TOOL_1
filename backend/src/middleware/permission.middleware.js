
import userRepository from "../repositories/user.repository.js";

async function getEffectivePermissions(userId) {
  const user = await userRepository.getUserPermissions(userId);

  if (!user) {
    return { user: null, permissions: new Set() };
  }

  const effectivePermissions = new Set();

  for (const assignment of user.permissionSets || []) {
    const permissionSet = assignment.permissionSet;

    if (!permissionSet || !permissionSet.active) {
      continue;
    }

    for (const item of permissionSet.permissions || []) {
      const permission = item.permission;

      if (
        permission &&
        permission.active &&
        (!permission.module || permission.module.active)
      ) {
        effectivePermissions.add(permission.name);
      }
    }
  }

  return { user, permissions: effectivePermissions };
}

function checkPermissions(requiredPermissions) {
  return async (req, res, next) => {
    try {
      if (!req.user?.id) {
        return res.status(401).json({
          message: "Authentication required",
        });
      }

      const { user, permissions } = await getEffectivePermissions(
        req.user.id
      );

      if (!user) {
        return res.status(401).json({
          message: "User not found",
        });
      }

      if (user.status !== "ACTIVE") {
        return res.status(403).json({
          message: "User account is inactive or locked",
        });
      }

      const hasAccess = requiredPermissions.some((permission) =>
        permissions.has(permission)
      );

      if (!hasAccess) {
        return res.status(403).json({
          message: "Permission denied",
          requiredPermissions,
        });
      }

      next();
    } catch (error) {
      console.error("Permission middleware:", error);

      return res.status(500).json({
        message: "Permission validation failed",
      });
    }
  };
}

export const hasPermission = (permissionName) =>
  checkPermissions([permissionName]);

export const hasAnyPermission = (permissionNames) =>
  checkPermissions(permissionNames);
