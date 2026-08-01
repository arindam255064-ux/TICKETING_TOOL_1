import express from "express";

import { authenticate } from "../auth.js";

//import { getDashboard } from "../controllers/dashboard.controller.js";
import {
  getDashboard,
  getRecentTickets
} from "../controllers/dashboard.controller.js";
const router = express.Router();

router.get(
    "/",
    authenticate,
    getDashboard
);

router.get(
  "/recent",
  authenticate,
  getRecentTickets
);

export default router;