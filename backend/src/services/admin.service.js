import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";

import adminRepository from "../repositories/admin.repository.js";

import { sendEmail } from "../mailer.js";
import { audit } from "./audit.service.js";

class AdminService {

  async createAccount(data, actor) {

    const {
      accountType,
      name,
      email,
      password,
      teamName,
    } = data;

    const normalizedEmail =
      email.trim().toLowerCase();

    const existingUser =
      await adminRepository.findUserByEmail(
        normalizedEmail
      );

    if (existingUser) {
      throw new Error(
        "An account already exists with this email"
      );
    }

    let teamId = null;

    if (accountType === "TEAM") {

      const existingTeam =
        await adminRepository.findTeamByName(
          teamName
        );

      if (existingTeam) {
        throw new Error(
          "A team already exists with this name"
        );
      }

      const team =
        await adminRepository.createTeam(
          teamName.trim()
        );

      teamId = team.id;

    }

    const passwordHash =
      await bcrypt.hash(password, 12);

    const user =
      await adminRepository.createUser({

        name: name.trim(),

        email: normalizedEmail,

        passwordHash,

        role: {
          connect: {
            name: accountType,
          },
        },

        team:
          teamId
            ? {
                connect: {
                  id: teamId,
                },
              }
            : undefined,

      });

    const token = uuid();

    await adminRepository.createPasswordReset({

      userId: user.id,

      token,

      expiresAt: new Date(
        Date.now() +
        24 * 60 * 60 * 1000
      ),

    });

    await sendEmail({

      to: normalizedEmail,

      subject:
        "DCB Service Desk Account Created",

      html: `
      <h2>Welcome</h2>

      <p>Your account has been created.</p>

      <a href="http://localhost:5173/reset-password/${token}">
      Set Password
      </a>
      `,

    });

    return {
      user,
      teamId,
    };

  }

  async getUsers() {

  return adminRepository.getUsers();

}

async getUserById(id) {

  const user =
    await adminRepository.getUserById(id);

  if (!user) {
    throw new Error("User not found");
  }

  return user;

}

async updateUser(id, body, currentUser) {

  const {
    name,
    email,
    role,
    teamId,
    active,
  } = body;

  const allowedRoles = [
    "USER",
    "TEAM",
    "ADMIN",
    "SUPER_ADMIN",
  ];

  if (
    !name?.trim() ||
    !email?.trim() ||
    !allowedRoles.includes(role)
  ) {
    throw new Error(
      "Valid name, email and role are required"
    );
  }

  const existingUser =
    await adminRepository.findUserById(id);

  if (!existingUser) {
    throw new Error("User not found");
  }

  const duplicate =
    await adminRepository.findUserByEmailExcept(
      email.trim(),
      id
    );

  if (duplicate) {
    throw new Error(
      "Another account already uses this email"
    );
  }

  if (
    id === currentUser.id &&
    active === false
  ) {
    throw new Error(
      "You cannot deactivate your own account"
    );
  }

  let finalTeamId = null;

  if (role === "TEAM") {

    if (!teamId) {
      throw new Error(
        "A team must be selected"
      );
    }

    const team =
      await adminRepository.findTeamById(
        teamId
      );

    if (!team) {
      throw new Error(
        "Selected team does not exist"
      );
    }

    finalTeamId = team.id;

  }

  await adminRepository.updateUser(id, {

    name: name.trim(),

    email: email.trim().toLowerCase(),

    status: active
      ? "ACTIVE"
      : "INACTIVE",

    role: {
      connect: {
        name: role,
      },
    },

    team:
      finalTeamId
        ? {
            connect: {
              id: finalTeamId,
            },
          }
        : {
            disconnect: true,
          },

  });

  await audit(

    currentUser.id,

    "UPDATE_USER",

    "USER",

    id,

    {

      oldName: existingUser.name,

      newName: name.trim(),

      oldEmail: existingUser.email,

      newEmail: email.trim().toLowerCase(),

      oldRole: existingUser.roleId,

      newRole: role,

      oldTeamId: existingUser.teamId,

      newTeamId: finalTeamId,

      active,

    }

  );

}

async resetUserPassword(id, currentUser) {

  const user =
    await adminRepository.findUserById(id);

  if (!user) {
    throw new Error("User not found");
  }

  await adminRepository.deletePasswordResets(
    id
  );

  const token = uuid();

  await adminRepository.createPasswordReset({

    userId: id,

    token,

    expiresAt: new Date(
      Date.now() +
      24 * 60 * 60 * 1000
    ),

  });

  await sendEmail({

    to: user.email,

    subject:
      "Reset your DCB Service Desk password",

    html: `
      <h2>Password Reset</h2>

      <p>Click the link below to set a new password.</p>

      <a href="http://localhost:5173/reset-password/${token}">
        Reset Password
      </a>
    `,

  });

  await audit(

    currentUser.id,

    "RESET_PASSWORD",

    "USER",

    id,

    {}

  );

}

async deactivateUser(id, currentUser) {

  const user =
    await adminRepository.findUserById(id);

  if (!user) {
    throw new Error("User not found");
  }

  if (id === currentUser.id) {
    throw new Error(
      "You cannot deactivate your own account"
    );
  }

  await adminRepository.deactivateUser(id);

  await audit(
    currentUser.id,
    "DEACTIVATE_USER",
    "USER",
    id,
    {}
  );

}

}

export default new AdminService();