import express from "express";

import { authenticate } from "../auth.js";
import { hasPermission } from "../middleware/permission.middleware.js";

import {
  createAccount,
  getUsers,
  getUserById,
  updateUser,
  resetUserPassword,
  deactivateUser,
  adminUpdateTicket,
} from "../controllers/admin.controller.js";

import {
  createTeam,
  getAllTeams,
  getTeamDetails,
  updateTeam,
  deactivateTeam
} from "../controllers/team.controller.js";



const router = express.Router();

/*
|--------------------------------------------------------------------------
| Accounts
|--------------------------------------------------------------------------
*/

router.post(
  "/accounts",
  authenticate,
  hasPermission("user.create"),
  createAccount
);

/*
|--------------------------------------------------------------------------
| Users
|--------------------------------------------------------------------------
*/

router.get(
  "/users",
  authenticate,
  hasPermission("user.view"),
  getUsers
);

router.get(
  "/users/:id",
  authenticate,
  hasPermission("user.view"),
  getUserById
);

router.patch(
  "/users/:id",
  authenticate,
  hasPermission("user.update"),
  updateUser
);
router.patch(
  "/users/:id/password",
  authenticate,
  hasPermission("user.update"),
  resetUserPassword
);

router.delete(
  "/users/:id",
  authenticate,
  hasPermission("user.deactivate"),
  deactivateUser
);

/*
|--------------------------------------------------------------------------
| Ticket Management
|--------------------------------------------------------------------------
*/

router.patch(
  "/tickets/:id",
  authenticate,
  hasPermission("ticket.update"),
  adminUpdateTicket
);

/*
|--------------------------------------------------------------------------
| Team Management
|--------------------------------------------------------------------------
*/

router.post(
  "/teams",
  authenticate,
  hasPermission("team.create"),
  createTeam
);

router.get(
  "/teams",
  authenticate,
  hasPermission("team.view"),
  getAllTeams
);

router.get(
  "/teams/:id",
  authenticate,
  hasPermission("team.view"),
  getTeamDetails
);

router.patch(
  "/teams/:id",
  authenticate,
  hasPermission("team.update"),
  updateTeam
);

router.delete(
  "/teams/:id",
  authenticate,
  hasPermission("team.deactivate"),
  deactivateTeam
);



export default router;


