
import authService from "../services/auth.service.js";
import { audit } from "../services/audit.service.js";
import mfaService from "../services/mfa.service.js";
import {
  createMfaToken,
  verifyMfaToken,
  consumeMfaToken,
} from "../utils/mfaToken.js";
import authRepository from "../repositories/auth.repository.js";
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const result = await authService.login(
      email.trim(),
      password
    );

    // LOCAL DEVELOPMENT MFA BYPASS
    if (result.localMfaBypassed) {
      await audit(
        result.user.id,
        "LOGIN",
        "USER",
        result.user.id
      );

      // Fetch effective permissions from assigned Permission Sets.
      const currentUser = await authService.getCurrentUser(
        result.user.id
      );

      return res.json({
        token: result.token,
        user: currentUser,
      });
    }

    if (result.enrollmentRequired) {
      return res.json({
        enrollmentRequired: true,
        mfaToken: result.mfaToken,
      });
    }

    if (result.mfaRequired) {
      return res.json({
        mfaRequired: true,
        mfaToken: result.mfaToken,
      });
    }

    return res.status(401).json({
      message: "MFA authentication required",
    });

  } catch (error) {
    console.error("Login failed:", error.message);

    return res.status(401).json({
      message: "Invalid email or password",
    });
  }
};

export const verifyMfaLogin = async (req, res) => {
  try {
    const authHeader = req.headers.authorization || "";

    const mfaToken = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;

    const { otp, recoveryCode } = req.body;

    if (!mfaToken) {
      return res.status(400).json({
        message: "MFA token is required",
      });
    }

    const hasOtp = /^\d{6}$/.test(String(otp || ""));

    const hasRecoveryCode =
      /^[A-Fa-f0-9]{6}-[A-Fa-f0-9]{6}$/.test(
        String(recoveryCode || "")
      );

    if (hasOtp === hasRecoveryCode) {
      return res.status(400).json({
        message: "Provide either OTP or recovery code",
      });
    }

    const { userId, jti } = await verifyMfaToken(
      mfaToken,
      "verify"
    );

    const valid = hasOtp
      ? await mfaService.verifyLogin(userId, otp)
      : await mfaService.verifyRecoveryCode(
          userId,
          recoveryCode
        );

    if (!valid) {
      return res.status(401).json({
        message: "Invalid or already-used authentication code",
      });
    }

    const challengeConsumed = await consumeMfaToken(
      jti,
      userId,
      "verify"
    );

    if (!challengeConsumed) {
      return res.status(401).json({
        message: "MFA token expired or already used",
      });
    }

    const { token, user } =
      await authService.completeMfaLogin(userId);

    await audit(user.id, "LOGIN", "USER", user.id);

    // Get effective permissions from assigned Permission Sets.
    const currentUser = await authService.getCurrentUser(
      user.id
    );

    return res.json({
      token,
      user: currentUser,
    });

  } catch (error) {
    console.error("MFA LOGIN ERROR:", error);

    return res.status(401).json({
      message: "MFA verification failed or token expired",
    });
  }
};

export const beginMfaEnrollment = async (req, res) => {
  try {
    const authHeader = req.headers.authorization || "";

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;

    if (!token) {
      return res.status(401).json({
        message: "MFA enrollment token required",
      });
    }

    const { userId } = await verifyMfaToken(
      token,
      "enroll"
    );

    const user = await authService.getCurrentUser(userId);

    const result = await mfaService.beginEnrollment(
      userId,
      user.email
    );

    return res.json(result);

  } catch (error) {
    console.error("MFA enrollment start failed:", error);

    return res.status(401).json({
      message: "Unable to start MFA enrollment",
    });
  }
};

export const confirmMfaEnrollment = async (req, res) => {
  try {
    const authHeader = req.headers.authorization || "";

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;

    const { otp } = req.body;

    if (!token || !/^\d{6}$/.test(String(otp || ""))) {
      return res.status(400).json({
        message: "MFA token and six-digit OTP are required",
      });
    }

    const { userId, jti } = await verifyMfaToken(
      token,
      "enroll"
    );

    const enrollmentResult = await mfaService.confirmEnrollment(
      userId,
      otp,
      jti
    );

    return res.json({
      success: true,
      mfaRequired: true,
      mfaToken: await createMfaToken(userId, "verify"),
      recoveryCodes: enrollmentResult.recoveryCodes,
      message: "MFA enrollment successful. Save your recovery codes securely.",
    });

  } catch (error) {
    console.error("MFA enrollment verification failed:", error);

    return res.status(401).json({
      message: "MFA enrollment verification failed",
    });
  }
};

// GET CURRENT AUTHENTICATED USER
export const me = async (req, res) => {
  try {
    const currentUser = await authService.getCurrentUser(
      req.user.id
    );

    return res.json(currentUser);

  } catch (err) {
    console.error("Get current user failed:", err);

    return res.status(500).json({
      message: "Failed to retrieve current user",
    });
  }
};

// UPDATE PROFILE
export const updateProfile = async (req, res) => {
  try {
    const user = await authService.updateProfile(
      req.user.id,
      req.body
    );

    return res.json(user);

  } catch (err) {
    console.error("Profile update failed:", err);

    return res.status(500).json({
      message: err.message,
    });
  }
};

// CHANGE PASSWORD
export const changePassword = async (req, res) => {
  try {
    const result = await authService.changePassword(
      req.user.id,
      req.body
    );

    return res.json(result);

  } catch (err) {
    return res.status(400).json({
      message: err.message,
    });
  }
};


export const logout = async (req, res) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;

    if (!token) {
      return res.status(401).json({
        message: "Authentication token required",
      });
    }

    await authRepository.deleteSession(token);

    return res.json({
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);

    return res.status(500).json({
      message: "Unable to log out",
    });
  }
};