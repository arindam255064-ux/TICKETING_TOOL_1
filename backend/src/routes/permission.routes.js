import express from "express";

import {
  authenticate,
} from "../auth.js";

import {
  createPermission,
  getPermissions,
  getPermissionDetails,
  updatePermission,
  deactivatePermission,
} from "../controllers/permission.controller.js";
import { hasPermission } from "../middleware/permission.middleware.js";

const router = express.Router();

router.post(
  "/",
  authenticate,
  hasPermission("permission.create"),
  createPermission
);

router.get(
  "/",
  authenticate,
  hasPermission("permission.view"),
  getPermissions
);


router.get(
  "/:id",
  authenticate,
  hasPermission("permission.view"),
  getPermissionDetails
);


router.patch(
  "/:id",
  authenticate,
  hasPermission("permission.update"),
  updatePermission
);

router.delete(
  "/:id",
  authenticate,
  hasPermission("permission.deactivate"),
  deactivatePermission
);
export default router;