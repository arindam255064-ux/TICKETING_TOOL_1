import express from "express";

import { authenticate } from "../auth.js";

import {
  getTeams,
  createTeam,
  getAllTeams,
  getTeamDetails,
  updateTeam,
  deactivateTeam,
  activateTeam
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

// router.post(
//   "/",
//   authenticate,
//   hasPermission("team.create"),
//   createTeam
// );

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

router.get(
  "/admin",
  authenticate,
  hasPermission("team.view"),
  getAllTeams
);

router.get(
  "/:id",
  authenticate,
  hasPermission("team.view"),
  getTeamDetails
);

router.patch(
  "/:id",
  authenticate,
  hasPermission("team.update"),
  updateTeam
);

router.delete(
  "/:id",
  authenticate,
  hasPermission("team.deactivate"),
  deactivateTeam
);

router.patch(
  "/:id/activate",
  authenticate,
  hasPermission("team.update"),
  activateTeam
);

export default router;