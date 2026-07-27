import express from "express";

import { authenticate } from "../auth.js";

import {

    getNotifications,
    markNotificationRead,
    markAllNotificationsRead

} from "../controllers/notification.controller.js";

const router = express.Router();

router.get(
    "/",
    authenticate,
    getNotifications
);

router.patch(
    "/:id/read",
    authenticate,
    markNotificationRead
);

router.patch(
    "/read-all",
    authenticate,
    markAllNotificationsRead
);

export default router;