
import express from "express";

import { authenticate } from "../auth.js";
import { hasPermission } from "../middleware/permission.middleware.js";

import {
  getReports,
  getSlaReport,
  searchTickets,
  getUserAnalytics,
  getTicketActivities,
  getAuditLogs,
  exportTickets,
  exportUserAnalytics,
  exportTicketActivities,
  exportAuditLogs,
  getSuperAdminAnalytics,
  getExecutiveDashboard,
  getTicketAging,
  getBacklogAnalysis,
  getReopenedTickets,
  getTimeInStatus,
} from "../controllers/report.controller.js";

const router = express.Router();

router.use(authenticate, hasPermission("report.view"));

router.get("/", getReports);
router.get("/sla", getSlaReport);

router.get("/tickets", searchTickets);
router.get("/users", getUserAnalytics);
router.get("/activities", getTicketActivities);
router.get("/audit-logs", getAuditLogs);

router.get(
  "/export/tickets",
  hasPermission("report.export"),
  exportTickets
);
router.get(
  "/export/users",
  hasPermission("report.export"),
  exportUserAnalytics
);
router.get(
  "/export/activities",
  hasPermission("report.export"),
  exportTicketActivities
);
router.get(
  "/export/audit-logs",
  hasPermission("report.export"),
  exportAuditLogs
);

router.get("/super-admin", getSuperAdminAnalytics);

router.get(
  "/executive-dashboard",
  hasPermission("report.executive_dashboard.view"),
  getExecutiveDashboard
);

router.get("/time-in-status", getTimeInStatus);
router.get("/ticket-aging", getTicketAging);
router.get("/backlog-analysis", getBacklogAnalysis);
router.get("/reopened-tickets", getReopenedTickets);

export default router;
