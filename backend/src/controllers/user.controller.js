
import rolePermissionService from "../services/role-permission.service.js";

export const getMyPermissions = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        message: "Invalid user authentication",
      });
    }

    const result =
      await rolePermissionService.getMyPermissions(
        req.user.id
      );

    return res.json(result);

  } catch (error) {
    console.error("Get my permissions error:", error);

    if (error.message === "User not found") {
      return res.status(404).json({
        message: error.message,
      });
    }

    if (error.message === "User role is inactive") {
      return res.status(403).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Unable to retrieve your permissions",
    });
  }
};
