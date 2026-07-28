import express from "express";

import {
  authenticate,
  authorize,
} from "../auth.js";

import {
  createRole,
  getRoles,
  getRoleDetails,
  updateRole,
  deactivateRole,
} from "../controllers/role.controller.js";

const router = express.Router();

router.post(
  "/",
  authenticate,
  authorize("SUPER_ADMIN"),
  createRole
);

router.get(
  "/",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  getRoles
);

router.get(
  "/:id",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  getRoleDetails
);

router.patch(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN"),
  updateRole
);

router.delete(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN"),
  deactivateRole
);

export default router;