import express from "express";

import { authenticate } from "../auth.js";
import { hasPermission } from "../middleware/permission.middleware.js";

import {
  createDepartment,
  getDepartments,
  getDepartmentDetails,
  updateDepartment,
  deactivateDepartment,
  activateDepartment,
} from "../controllers/department.controller.js";


const router = express.Router();


// ==================================================
// CREATE
// ==================================================

router.post(
  "/",
  authenticate,
  hasPermission("department.create"),
  createDepartment
);


// ==================================================
// GET ALL
// Active + Inactive
// ==================================================

router.get(
  "/",
  authenticate,
  hasPermission("department.view"),
  getDepartments
);


// ==================================================
// GET DETAILS
// ==================================================

router.get(
  "/:id",
  authenticate,
  hasPermission("department.view"),
  getDepartmentDetails
);


// ==================================================
// UPDATE
// ==================================================

router.patch(
  "/:id",
  authenticate,
  hasPermission("department.update"),
  updateDepartment
);


// ==================================================
// ACTIVATE
// ==================================================

router.patch(
  "/:id/activate",
  authenticate,
  hasPermission("department.update"),
  activateDepartment
);


// ==================================================
// DEACTIVATE
// ==================================================

router.delete(
  "/:id",
  authenticate,
  hasPermission("department.deactivate"),
  deactivateDepartment
);


export default router;