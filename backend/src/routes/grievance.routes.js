
import express from "express";
import { authenticate } from "../auth.js";
import { hasPermission, hasAnyPermission } from "../middleware/permission.middleware.js";
import {
  createGrievance,
  getGrievances,
  getGrievance,
  addGrievanceMessage,
  updateGrievanceStatus,
  assignGrievance,
} from "../controllers/grievance.controller.js";

const router = express.Router();

router.post("/", authenticate, createGrievance);
router.get("/", authenticate, getGrievances);
router.get("/:id", authenticate, getGrievance);
router.post("/:id/messages", authenticate, addGrievanceMessage);

router.patch(
  "/:id/status",
  authenticate,
  hasAnyPermission(["grievance.update", "grievance.manage"]),
  updateGrievanceStatus
);

router.patch(
  "/:id/assign",
  authenticate,
  hasAnyPermission(["grievance.assign", "grievance.manage"]),
  assignGrievance
);

export default router;
