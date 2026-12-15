
import express from "express";
import { authenticate } from "../auth.js";
import { hasPermission } from "../middleware/permission.middleware.js";

import {
  getPermissionModules,
  getPermissionSets,
  getPermissionSet,
  createPermissionSet,
  updatePermissionSet,
  assignPermissionSetsToUser,
  getUserPermissionSets,
} from "../controllers/permission-set.controller.js";

const router = express.Router();

router.use(authenticate);

// Permission modules and Permission Set catalogue
router.get(
  "/modules",
  hasPermission("permission_set.view"),
  getPermissionModules
);

router.get(
  "/",
  hasPermission("permission_set.view"),
  getPermissionSets
);

router.post(
  "/",
  hasPermission("permission_set.create"),
  createPermissionSet
);

router.get(
  "/users/:userId",
  hasPermission("permission_set.view"),
  getUserPermissionSets
);

router.put(
  "/users/:userId",
  hasPermission("permission_set.assign"),
  assignPermissionSetsToUser
);

router.get(
  "/:id",
  hasPermission("permission_set.view"),
  getPermissionSet
);

router.put(
  "/:id",
  hasPermission("permission_set.update"),
  updatePermissionSet
);

export default router;
