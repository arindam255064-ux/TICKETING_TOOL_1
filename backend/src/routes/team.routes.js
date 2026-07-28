import express from "express";

import { authenticate, authorize } from "../auth.js";

import {
  getTeams,
  createTeam
} from "../controllers/team.controller.js";
import { hasPermission } from "../middleware/permission.middleware.js";


const router = express.Router();

/*
|--------------------------------------------------------------------------
| Public Teams
|--------------------------------------------------------------------------
*/

router.get(
  "/",
  authenticate,
  getTeams
);

/*
|--------------------------------------------------------------------------
| Admin Team Management
|--------------------------------------------------------------------------
*/

router.post(
  "/",
  authenticate,
  hasPermission("team.create"),
  createTeam
);

export default router;