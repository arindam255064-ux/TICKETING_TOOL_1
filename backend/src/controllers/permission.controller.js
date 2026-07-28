import permissionService from "../services/permission.service.js";

export const createPermission = async (req, res) => {

  try {

    const permission =
      await permissionService.createPermission(
        req.body,
        req.user
      );

    return res.status(201).json({
      message:
        "Permission created successfully",
      permission,
    });

  } catch (error) {

    console.error(error);

    return res.status(400).json({
      message: error.message,
    });

  }

};

export const getPermissions = async (req, res) => {

  try {

    const permissions =
      await permissionService.getAllPermissions();

    return res.json(permissions);

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: "Unable to load permissions",
    });

  }

};


export const getPermissionDetails = async (req, res) => {

  try {

    const permission =
      await permissionService.getPermissionDetails(
        req.params.id
      );

    return res.json(permission);

  } catch (error) {

    console.error(error);

    return res.status(404).json({
      message: error.message,
    });

  }

};


export const updatePermission = async (req, res) => {

  try {

    const permission =
      await permissionService.updatePermission(
        req.params.id,
        req.body,
        req.user
      );

    return res.json({
      message: "Permission updated successfully",
      permission,
    });

  } catch (error) {

    console.error(error);

    return res.status(400).json({
      message: error.message,
    });

  }

};

export const deactivatePermission = async (req, res) => {

  try {

    await permissionService.deactivatePermission(
      req.params.id,
      req.user
    );

    return res.json({
      message: "Permission deactivated successfully",
    });

  } catch (error) {

    console.error(error);

    return res.status(400).json({
      message: error.message,
    });

  }

};