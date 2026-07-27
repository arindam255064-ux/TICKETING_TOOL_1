import express from "express";

import {
  authenticate,
  authorize,
} from "../auth.js";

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
  authorize(
    "ADMIN",
    "SUPER_ADMIN"
  ),
  createDepartment
);

router.get(
  "/",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  getDepartments
);

router.get(
  "/:id",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  getDepartmentDetails
);

router.patch(
  "/:id",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  updateDepartment
);

router.delete(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN"),
  deactivateDepartment
);
export default router;