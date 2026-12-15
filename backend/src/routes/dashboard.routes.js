
import express from "express";
import { authenticate } from "../auth.js";
import { hasPermission } from "../middleware/permission.middleware.js";
import {
  getDashboard,
  getRecentTickets
} from "../controllers/dashboard.controller.js";

const router = express.Router();

router.get(
  "/",
  authenticate,
  hasPermission("dashboard.view"),
  getDashboard
);

router.get(
  "/recent",
  authenticate,
  hasPermission("dashboard.view"),
  getRecentTickets
);

export default router;
