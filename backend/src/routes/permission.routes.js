import express from "express";

import {
  authenticate,
  authorize,
} from "../auth.js";

import {
  createPermission,
  getPermissions,
  getPermissionDetails,
  updatePermission,
  deactivatePermission,
} from "../controllers/permission.controller.js";

const router = express.Router();

router.post(
  "/",
  authenticate,
  authorize("SUPER_ADMIN"),
  createPermission
);

router.get(
  "/",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  getPermissions
);


router.get(
  "/:id",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  getPermissionDetails
);


router.patch(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN"),
  updatePermission
);

router.delete(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN"),
  deactivatePermission
);
export default router;