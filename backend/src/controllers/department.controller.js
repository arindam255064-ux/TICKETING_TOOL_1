import departmentService from "../services/department.service.js";


// ==================================================
// CREATE DEPARTMENT
// ==================================================

export const createDepartment = async (
  req,
  res
) => {

  try {

    const department =
      await departmentService.createDepartment(
        req.body,
        req.user
      );

    return res.status(201).json({

      message:
        "Department created successfully",

      department,

    });

  } catch (error) {

    console.error(error);

    return res.status(400).json({

      message:
        error.message,

    });

  }

};


// ==================================================
// GET ALL DEPARTMENTS
// Active + Inactive
// ==================================================

export const getDepartments = async (
  req,
  res
) => {

  try {

    const departments =
      await departmentService.getAllDepartments();

    return res.json(
      departments
    );

  } catch (error) {

    console.error(error);

    return res.status(500).json({

      message:
        "Unable to load departments",

    });

  }

};


// ==================================================
// GET DEPARTMENT DETAILS
// ==================================================

export const getDepartmentDetails = async (
  req,
  res
) => {

  try {

    const department =
      await departmentService.getDepartmentDetails(
        req.params.id
      );

    return res.json(
      department
    );

  } catch (error) {

    console.error(error);

    return res.status(404).json({

      message:
        error.message,

    });

  }

};


// ==================================================
// UPDATE DEPARTMENT
// ==================================================

export const updateDepartment = async (
  req,
  res
) => {

  try {

    const department =
      await departmentService.updateDepartment(
        req.params.id,
        req.body,
        req.user
      );

    return res.json({

      message:
        "Department updated successfully",

      department,

    });

  } catch (error) {

    console.error(error);

    return res.status(400).json({

      message:
        error.message,

    });

  }

};


// ==================================================
// DEACTIVATE DEPARTMENT
// ==================================================

export const deactivateDepartment = async (
  req,
  res
) => {

  try {

    await departmentService.deactivateDepartment(
      req.params.id,
      req.user
    );

    return res.json({

      message:
        "Department deactivated successfully",

    });

  } catch (error) {

    console.error(error);

    return res.status(400).json({

      message:
        error.message,

    });

  }

};


// ==================================================
// ACTIVATE DEPARTMENT
// ==================================================

export const activateDepartment = async (
  req,
  res
) => {

  try {

    await departmentService.activateDepartment(
      req.params.id,
      req.user
    );

    return res.json({

      message:
        "Department activated successfully",

    });

  } catch (error) {

    console.error(error);

    return res.status(400).json({

      message:
        error.message,

    });

  }

};