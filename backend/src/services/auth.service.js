
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import authRepository from "../repositories/auth.repository.js";
import userRepository from "../repositories/user.repository.js";
import { createMfaToken } from "../utils/mfaToken.js";

class AuthService {
  async getEffectivePermissions(userId) {
    const user = await userRepository.getUserPermissions(userId);

    if (!user || user.status !== "ACTIVE") {
      throw new Error("User not found or inactive");
    }

    const permissions = new Set();

    for (const assignment of user.permissionSets || []) {
      const permissionSet = assignment.permissionSet;

      if (!permissionSet || !permissionSet.active) continue;

      for (const item of permissionSet.permissions || []) {
        const permission = item.permission;

        if (
          permission &&
          permission.active &&
          (!permission.module || permission.module.active)
        ) {
          permissions.add(permission.name);
        }
      }
    }

    return [...permissions];
  }

  async login(email, password) {
    const user = await authRepository.findUserByEmail(email);

    if (!user || user.status !== "ACTIVE") {
      throw new Error("Invalid email or password");
    }

    const valid = await bcrypt.compare(password, user.passwordHash);

    if (!valid) {
      throw new Error("Invalid email or password");
    }

    // LOCAL DEVELOPMENT ONLY: Bypass MFA
    if (
      process.env.MFA_BYPASS === "true" &&
      process.env.NODE_ENV === "development"
    ) {
      const token = jwt.sign(
        {
          id: user.id,
          role: user.role.name,
          teamId: user.teamId,
          departmentId: user.departmentId,
          tokenUse: "access",
        },
        process.env.JWT_SECRET,
        {
          expiresIn: process.env.JWT_EXPIRES_IN || "8h",
        }
      );

      await authRepository.createSession({
        userId: user.id,
        token,
        expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000),
      });

      return {
        localMfaBypassed: true,
        token,
        user,
      };
    }

    if (user.mfaEnabled) {
      return {
        mfaRequired: true,
        mfaToken: await createMfaToken(user.id, "verify"),
      };
    }

    return {
      enrollmentRequired: true,
      mfaToken: await createMfaToken(user.id, "enroll"),
    };
  }

  async completeMfaLogin(userId) {
    const user = await authRepository.findUserById(userId);

    if (!user || user.status !== "ACTIVE") {
      throw new Error("User account is inactive or unavailable");
    }

    if (!user.mfaEnabled || !user.mfaSecret) {
      throw new Error("MFA enrollment is incomplete");
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role.name,
        teamId: user.teamId,
        departmentId: user.departmentId,
        tokenUse: "access",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "8h",
      }
    );

    await authRepository.createSession({
      userId: user.id,
      token,
      expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000),
    });

    return {
      token,
      user,
    };
  }

  async getCurrentUser(id) {
    const user = await authRepository.findUserById(id);

    if (!user || user.status !== "ACTIVE") {
      throw new Error("User not found or inactive");
    }

    const permissions = await this.getEffectivePermissions(id);

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role?.name || null,
      teamId: user.teamId,
      departmentId: user.departmentId,
      permissions,
    };
  }

  async updateProfile(userId, payload) {
    const user = await authRepository.updateProfile(userId, payload);
    const permissions = await this.getEffectivePermissions(userId);

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      status: user.status,

      role: {
        id: user.role.id,
        name: user.role.name,
      },

      department: user.department
        ? {
            id: user.department.id,
            name: user.department.name,
          }
        : null,

      team: user.team
        ? {
            id: user.team.id,
            name: user.team.name,
          }
        : null,

      permissions,
    };
  }

  async changePassword(userId, payload) {
    const user = await authRepository.findUserById(userId);

    if (!user) {
      throw new Error("User not found");
    }

    const valid = await bcrypt.compare(
      payload.currentPassword,
      user.passwordHash
    );

    if (!valid) {
      throw new Error("Current password is incorrect");
    }

    const passwordHash = await bcrypt.hash(
      payload.newPassword,
      10
    );

    await authRepository.updatePassword(userId, passwordHash);

    return {
      message: "Password updated successfully",
    };
  }
}

export default new AuthService();
