import bcrypt from "bcryptjs";


import { audit } from "../services/audit.service.js";
import { v4 as uuidv4 } from "uuid";

import { sendEmail } from "../mailer.js";
import adminService from "../services/admin.service.js";
import userService from "../services/user.service.js";

import {
  calculateSlaDeadlines,
  createEscalationDeadline,
  recordTicketActivity,
} from "../services/ticket.utility.js";


export const createAccount = async (req, res) => {

  try {

    const result =
      await adminService.createAccount(
        req.body,
        req.user
      );

    return res.status(201).json({

      message:
        "Account created successfully",

      userId:
        result.user.id,

      teamId:
        result.teamId,

    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({

      message:
        error.message,

    });

  }

};


export const getUsers = async (req, res) => {

  try {

    const users =
      await adminService.getUsers();

    return res.json(users);

  } catch (error) {

    console.error(error);

    return res.status(500).json({

      message: "Unable to load users",

    });

  }

};


// ==================================================
// GET USERS WITHOUT TEAM
// ==================================================

export const getUsersWithoutTeam = async (
  req,
  res
) => {

  try {

    const users =
      await userService.getUsersWithoutTeam();

    return res.json(users);

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: "Unable to load available users",
    });

  }

};


// ==================================================
// ASSIGN USER TO TEAM
// ==================================================

export const assignUserToTeam = async (
  req,
  res
) => {

  try {

    const {
      userId,
      teamId,
    } = req.body;

    if (!userId || !teamId) {

      return res.status(400).json({
        message:
          "userId and teamId are required",
      });

    }

    const user =
      await userService.assignUserToTeam(
        userId,
        teamId
      );

    return res.json({

      message:
        "User assigned to team successfully",

      user,

    });

  } catch (error) {

    console.error(error);

    return res.status(400).json({
      message: error.message,
    });

  }

};


// ==================================================
// REMOVE USER FROM TEAM
// ==================================================

export const removeUserFromTeam = async (
  req,
  res
) => {

  try {

    const user =
      await userService.removeUserFromTeam(
        req.params.userId
      );

    return res.json({

      message:
        "User removed from team successfully",

      user,

    });

  } catch (error) {

    console.error(error);

    return res.status(400).json({
      message: error.message,
    });

  }

};



export const getUserById = async (req, res) => {

  try {

    const user =
      await adminService.getUserById(
        req.params.id
      );

    return res.json(user);

  } catch (error) {

    console.error(error);

    return res.status(
      error.message === "User not found"
        ? 404
        : 500
    ).json({
      message: error.message,
    });

  }

};

export const updateUser = async (req, res) => {

  try {

    await adminService.updateUser(

      req.params.id,

      req.body,

      req.user

    );

    return res.json({

      message:
        "User updated successfully",

    });

  } catch (error) {

    console.error(error);

    const message = error.message;

    let status = 500;

    if (message === "User not found") {
      status = 404;
    } else if (
      message.includes("already") ||
      message.includes("selected") ||
      message.includes("required") ||
      message.includes("deactivate")
    ) {
      status = 400;
    }

    return res.status(status).json({
      message,
    });

  }

};


export const resetUserPassword = async (req, res) => {

  try {

    await adminService.resetUserPassword(

      req.params.id,

      req.user

    );

    return res.json({

      message:
        "Password reset email sent successfully",

    });

  } catch (error) {

    console.error(error);

    return res.status(

      error.message === "User not found"
        ? 404
        : 500

    ).json({

      message: error.message,

    });

  }

};


export const deactivateUser = async (req, res) => {

  try {

    console.log("===== DEACTIVATE API HIT =====");
    console.log("User ID:", req.params.id);

    await adminService.deactivateUser(
      req.params.id,
      req.user
    );

    return res.json({
      message: "User deactivated successfully",
    });

  } catch (error) {

    console.error(error);

    return res.status(
      error.message === "User not found"
        ? 404
        : 400
    ).json({
      message: error.message,
    });

  }

};


export const activateUser = async (req, res) => {
  try {
    console.log("===== ACTIVATE USER API HIT =====");
    console.log("User ID:", req.params.id);

    await adminService.activateUser(
      req.params.id,
      req.user
    );

    return res.json({
      message: "User activated successfully",
    });

  } catch (error) {
    console.error(error);

    return res.status(
      error.message === "User not found"
        ? 404
        : 400
    ).json({
      message: error.message,
    });
  }
};



export const adminUpdateTicket = async (req, res) => {

  try {

    await adminService.adminUpdateTicket(

      req.params.id,

      req.body,

      req.user

    );

    return res.json({

      message:
        "Ticket updated successfully",

    });

  } catch (error) {

    console.error(error);

    const status =
      error.message === "Ticket not found"
        ? 404
        : 400;

    return res.status(status).json({

      message:
        error.message,

    });

  }

};