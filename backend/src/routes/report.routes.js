import express from "express";

import { authenticate, authorize } from "../auth.js";

import {
  getReports,
  getSlaReport,
} from "../controllers/report.controller.js";

const router = express.Router();

router.get(
  "/",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  getReports
);

router.get(
  "/sla",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  getSlaReport
);

export default router;