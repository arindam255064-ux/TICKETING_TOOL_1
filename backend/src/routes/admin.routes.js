import express from "express";

import { authenticate, authorize } from "../auth.js";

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
  authorize("ADMIN", "SUPER_ADMIN"),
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
  authorize("ADMIN", "SUPER_ADMIN"),
  getUsers
);

router.get(
  "/users/:id",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  getUserById
);

router.patch(
  "/users/:id",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  updateUser
);

router.patch(
  "/users/:id/password",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  resetUserPassword
);

router.delete(
  "/users/:id",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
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
  authorize("SUPER_ADMIN"),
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
  authorize("ADMIN", "SUPER_ADMIN"),
  createTeam
);

router.get(
  "/teams",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  getAllTeams
);

router.get(
  "/teams/:id",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  getTeamDetails
);

router.patch(
  "/teams/:id",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  updateTeam
);

router.delete(
  "/teams/:id",
  authenticate,
  authorize("SUPER_ADMIN"),
  deactivateTeam
);



export default router;


