import userRepository from "../repositories/user.repository.js";

export const hasPermission = (permissionName) => {

  return async (req, res, next) => {

    try {

      const user =
        await userRepository.getUserPermissions(req.user.id);

      if (!user) {
        return res.status(401).json({
          message: "User not found",
        });
      }

      if (!user.role) {
        return res.status(403).json({
          message: "No role assigned to user",
        });
      }

     const hasAccess =
        user.role.permissions.some(
            rp => rp.permission.name === permissionName
        );

        if (!hasAccess) {

        return res.status(403).json({
            message: "Permission denied"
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

};