import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import authRepository from "../repositories/auth.repository.js";

const MFA_TOKEN_EXPIRY_SECONDS = 300;

export async function createMfaToken(userId, purpose) {
  if (!["enroll", "verify"].includes(purpose)) {
    throw new Error("Invalid MFA token purpose");
  }

  const jti = crypto.randomUUID();

  const expiresAt = new Date(
    Date.now() + MFA_TOKEN_EXPIRY_SECONDS * 1000
  );

  await authRepository.createMfaChallenge({
    jti,
    userId,
    purpose,
    expiresAt,
  });

  return jwt.sign(
    {
      sub: userId,
      jti,
      tokenUse: "mfa",
      purpose,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: MFA_TOKEN_EXPIRY_SECONDS,
    }
  );
}

export async function verifyMfaToken(token, expectedPurpose) {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  if (
    decoded.tokenUse !== "mfa" ||
    decoded.purpose !== expectedPurpose ||
    !decoded.sub ||
    !decoded.jti
  ) {
    throw new Error("Invalid MFA token");
  }

  return {
    userId: decoded.sub,
    purpose: decoded.purpose,
    jti: decoded.jti,
  };
}

export async function consumeMfaToken(jti, userId, purpose) {
  return authRepository.consumeMfaChallenge(
    jti,
    userId,
    purpose
  );
}