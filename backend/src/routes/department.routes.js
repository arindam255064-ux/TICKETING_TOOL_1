import express from "express";

import { authenticate } from "../auth.js";
import { hasPermission } from "../middleware/permission.middleware.js";
import {
  createDepartment,
  getDepartments,
  getDepartmentDetails,
  updateDepartment,
  deactivateDepartment,
} from "../controllers/department.controller.js";

const router = express.Router();

router.post(
  "/",
  authenticate,
  hasPermission("department.create"),
  createDepartment
);

router.get(
  "/",
  authenticate,
  hasPermission("department.view"),
  getDepartments
);

router.get(
  "/:id",
  authenticate,
  hasPermission("department.view"),
  getDepartmentDetails
);

router.patch(
  "/:id",
  authenticate,
  hasPermission("department.update"),
  updateDepartment
);

router.delete(
  "/:id",
  authenticate,
  hasPermission("department.deactivate"),
  deactivateDepartment
);
export default router;