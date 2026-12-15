
import express from "express";

import { authenticate } from "../auth.js";

import {
  getMyPermissions,
} from "../controllers/user.controller.js";

const router = express.Router();

router.get(
  "/me/permissions",
  authenticate,
  getMyPermissions
);

export default router;
