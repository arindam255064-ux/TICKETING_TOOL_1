import express from "express";

import {
  authenticate,
} from "../auth.js";

import { hasPermission } from "../middleware/permission.middleware.js";

import {
  assignPermissions,
  getRolePermissions,
} from "../controllers/role-permission.controller.js";

const router = express.Router();

router.get(
  "/:id/permissions",
  authenticate,
  hasPermission("role.view"),
  getRolePermissions
);

router.put(
  "/:id/permissions",
  authenticate,
  hasPermission("permission.assign"),
  assignPermissions
);

export default router;