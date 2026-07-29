import express from "express";

import { authenticate } from "../auth.js";
import { hasPermission } from "../middleware/permission.middleware.js";

import {
  getReports,
  getSlaReport,
} from "../controllers/report.controller.js";

const router = express.Router();

router.get(
  "/",
  authenticate,
  hasPermission("report.view"),
  getReports
);

router.get(
  "/sla",
  authenticate,
  hasPermission("report.view"),
  getSlaReport
);

export default router;