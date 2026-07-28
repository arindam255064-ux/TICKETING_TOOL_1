import express from "express";

import {
  authenticate,
  authorize,
} from "../auth.js";

import {
  assignPermissions,
  getRolePermissions,
} from "../controllers/role-permission.controller.js";

const router = express.Router();

router.get(
  "/:id/permissions",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  getRolePermissions
);

router.put(
  "/:id/permissions",
  authenticate,
  authorize("SUPER_ADMIN"),
  assignPermissions
);

export default router;