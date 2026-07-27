import express from "express";

import { authenticate } from "../auth.js";

import { getDashboard } from "../controllers/dashboard.controller.js";

const router = express.Router();

router.get(
    "/",
    authenticate,
    getDashboard
);

export default router;