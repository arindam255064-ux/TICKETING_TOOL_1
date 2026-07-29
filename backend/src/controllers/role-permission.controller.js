import rolePermissionService from "../services/role-permission.service.js";

export const assignPermissions = async (req, res) => {

  console.log("req.body =", req.body);
  console.log("headers =", req.headers["content-type"]);

  try {

    await rolePermissionService.assignPermissions(
      req.params.id,
      req.body,
      req.user
    );

    return res.json({
      message: "Permissions assigned successfully",
    });

  } catch (error) {

    console.error(error);

    return res.status(400).json({
      message: error.message,
    });

  }

};

export const getRolePermissions = async (req, res) => {

  try {

    const role =
      await rolePermissionService.getPermissions(
        req.params.id
      );

    return res.json(role);

  } catch (error) {

    console.error(error);

    return res.status(404).json({
      message: error.message,
    });

  }

};