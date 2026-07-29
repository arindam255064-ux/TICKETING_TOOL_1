import express from "express";

import {
  authenticate,
} from "../auth.js";

import {
  createRole,
  getRoles,
  getRoleDetails,
  updateRole,
  deactivateRole,
} from "../controllers/role.controller.js";
import { hasPermission } from "../middleware/permission.middleware.js";
const router = express.Router();

router.post(
  "/",
  authenticate,
  hasPermission("role.create"),
  createRole
);

router.get(
  "/",
  authenticate,
  hasPermission("role.view"),
  getRoles
);

router.get(
  "/:id",
  authenticate,
  hasPermission("role.view"),
  getRoleDetails
);

router.patch(
  "/:id",
  authenticate,
  hasPermission("role.update"),
  updateRole
);

router.delete(
  "/:id",
  authenticate,
  hasPermission("role.deactivate"),
  deactivateRole
);

export default router;