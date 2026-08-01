import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import authRepository from "../repositories/auth.repository.js";

class AuthService {
  async login(email, password) {
    const user = await authRepository.findUserByEmail(email);

    if (!user) {
      throw new Error("Invalid email or password");
    }

    const valid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!valid) {
      throw new Error("Invalid email or password");
    }

    const token = jwt.sign(
  {
    id: user.id,
    role: user.role.name,
    teamId: user.teamId,
    departmentId: user.departmentId,
  },
  process.env.JWT_SECRET,
  {
    expiresIn: process.env.JWT_EXPIRES_IN,
  }
);

    await authRepository.createSession({
      userId: user.id,
      token,
      expiresAt: new Date(
        Date.now() + 8 * 60 * 60 * 1000
      ),
    });

    return {
      token,
      user,
    };
  }

  async getCurrentUser(id) {

    const user =
      await authRepository.findUserById(id);

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role.name,
      teamId: user.teamId,
      departmentId: user.departmentId,
      permissions:
        user.role.permissions.map(
          p => p.permission.name
        )
    };

}

async getCurrentUser(id) {

  const user = await authRepository.findUserById(id);

  if (!user) {
    throw new Error("User not found");
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role.name,
    teamId: user.teamId,
    departmentId: user.departmentId,
    permissions: user.role.permissions.map(
      (p) => p.permission.name
    ),
  };
}

}

export default new AuthService();