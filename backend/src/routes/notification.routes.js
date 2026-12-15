
import express from "express";
import { authenticate } from "../auth.js";
import { hasPermission } from "../middleware/permission.middleware.js";

import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead
} from "../controllers/notification.controller.js";

const router = express.Router();

router.get(
  "/",
  authenticate,
  hasPermission("notification.view"),
  getNotifications
);

router.patch(
  "/:id/read",
  authenticate,
  hasPermission("notification.view"),
  markNotificationRead
);

router.patch(
  "/read-all",
  authenticate,
  hasPermission("notification.view"),
  markAllNotificationsRead
);

export default router;
