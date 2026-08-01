import authService from "../services/auth.service.js";
import { audit } from "../services/audit.service.js";

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const { token, user } = await authService.login(
      email.trim(),
      password
    );

    await audit(
      user.id,
      "LOGIN",
      "USER",
      user.id
    );

    return res.json({
  token,
  user: {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role.name,
    teamId: user.teamId,
    departmentId: user.departmentId,
    permissions: user.role.permissions.map(
      (rp) => rp.permission.name
    ),
  },
});

  } catch (error) {

    console.error(error);

    return res.status(401).json({
      message: error.message,
    });

  }
};

export const me = async (req, res) => {

  try {

    const user = await authService.getCurrentUser(req.user.id);

    return res.json(user);

  } catch (err) {

    return res.status(401).json({
      message: "Unauthorized"
    });

  }

};

