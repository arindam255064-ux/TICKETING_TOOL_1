import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";

import adminRepository from "../repositories/admin.repository.js";

import { sendEmail } from "../mailer.js";
import { audit } from "./audit.service.js";

class AdminService {

  async createAccount(data, actor) {

  const {
    name,
    email,
    password,
    roleId,
    departmentId,
    teamId,
  } = data;

  const normalizedEmail = email.trim().toLowerCase();

  const existingUser =
    await adminRepository.findUserByEmail(
      normalizedEmail
    );

  if (existingUser) {
    throw new Error(
      "An account already exists with this email"
    );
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
          id: roleId,
        },
      },

      department:
        departmentId
          ? {
              connect: {
                id: departmentId,
              },
            }
          : undefined,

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
      Date.now() + 24 * 60 * 60 * 1000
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

  await audit(

    actor.id,

    "CREATE_USER",

    "USER",

    user.id,

    {
      email: user.email,
      roleId,
      departmentId,
      teamId,
    }

  );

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
    roleId,
    departmentId,
    teamId,
  } = body;

  if (
    !name?.trim() ||
    !email?.trim() ||
    !roleId
  ) {
    throw new Error(
      "Name, Email and Role are required"
    );
  }

  const existingUser =
    await adminRepository.findUserById(id);

  if (!existingUser) {
    throw new Error("User not found");
  }

  const duplicate =
    await adminRepository.findUserByEmailExcept(
      email.trim().toLowerCase(),
      id
    );

  if (duplicate) {
    throw new Error(
      "Another account already uses this email"
    );
  }

  await adminRepository.updateUser(id, {

    name: name.trim(),

    email: email.trim().toLowerCase(),

    role: {
      connect: {
        id: roleId,
      },
    },

    department:
      departmentId
        ? {
            connect: {
              id: departmentId,
            },
          }
        : {
            disconnect: true,
          },

    team:
      teamId
        ? {
            connect: {
              id: teamId,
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
      name,
      email,
      roleId,
      departmentId,
      teamId,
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


async activateUser(id, currentUser) {

  const user =
    await adminRepository.findUserById(id);

  if (!user) {
    throw new Error("User not found");
  }

  if (user.status === "ACTIVE") {
    throw new Error(
      "User is already active"
    );
  }

  await adminRepository.activateUser(id);

  await audit(
    currentUser.id,
    "ACTIVATE_USER",
    "USER",
    id,
    {}
  );
}




}

export default new AdminService();