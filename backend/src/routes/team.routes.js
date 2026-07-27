import express from "express";

import { authenticate, authorize } from "../auth.js";

import {
  getTeams,
  createTeam
} from "../controllers/team.controller.js";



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
  authorize("ADMIN", "SUPER_ADMIN"),
  createTeam
);

export default router;