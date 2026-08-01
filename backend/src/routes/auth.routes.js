import express from "express";

import { authenticate } from "../auth.js";

import {
  login,
  me,
} from "../controllers/auth.controller.js";

const router = express.Router();

router.post(
  "/login",
  login
);

router.get(
  "/me",
  authenticate,
  me
);

export default router;