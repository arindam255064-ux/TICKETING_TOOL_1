
import {
  generateSecret,
  generateURI,
  verify,
} from "otplib";

import QRCode from "qrcode";
import {
  generateRecoveryCodes,
  hashRecoveryCode,
} from "../utils/mfaRecovery.js";
import authRepository from "../repositories/auth.repository.js";

import {
  encryptSecret,
  decryptSecret,
} from "../utils/mfaEncryption.js";

class MfaService {

  // Start Google Authenticator enrollment
  async beginEnrollment(userId, email) {
    const user = await authRepository.findUserById(userId);

    if (!user) {
      throw new Error("User not found");
    }

    if (user.mfaEnabled) {
      throw new Error("MFA is already enabled");
    }

    const secret = generateSecret();

    const encryptedSecret = encryptSecret(secret);

    await authRepository.updateMfaPendingSecret(
      userId,
      encryptedSecret
    );

    const uri = generateURI({
      issuer: "DCB Ticketing Portal",
      label: email,
      secret,
    });

    const qrCodeDataUrl = await QRCode.toDataURL(uri);

    return {
      qrCodeDataUrl,
      manualEntryKey: secret,
      message: "Scan the QR code using Google Authenticator",
    };
  }

  // Verify first OTP and activate MFA
  async confirmEnrollment(userId, token, jti) {
  const user = await authRepository.findUserById(userId);

  if (!user || user.status !== "ACTIVE") {
    throw new Error("User account is inactive or unavailable");
  }

  if (user.mfaEnabled || !user.mfaPendingSecret) {
    throw new Error("MFA enrollment not found or already completed");
  }

  const secret = decryptSecret(user.mfaPendingSecret);

  const result = await verify({
    secret,
    token: String(token),
  });

  if (!result.valid) {
    throw new Error("Invalid authenticator code");
  }

  // Consume enrollment challenge only after valid OTP
  const challengeConsumed = await authRepository.consumeMfaChallenge(
    jti,
    userId,
    "enroll"
  );

  if (!challengeConsumed) {
    throw new Error("Enrollment token expired or already used");
  }

  // Prevent reuse of the enrollment OTP
  const stepAccepted = await authRepository.updateMfaLastUsedStep(
    userId,
    result.timeStep
  );

  if (!stepAccepted) {
    throw new Error("Authenticator code already used");
  }

  await authRepository.enableMfa(
    userId,
    user.mfaPendingSecret
  );

  const recoveryCodes = await this.createRecoveryCodes(userId);

  return {
    success: true,
    recoveryCodes,
    message: "Google Authenticator MFA enabled successfully",
  };
}
  // Verify OTP during login
  async verifyLogin(userId, token) {
  const user = await authRepository.findUserById(userId);

  if (!user || !user.mfaEnabled || !user.mfaSecret) {
    throw new Error("MFA is not configured for this user");
  }

  if (user.status !== "ACTIVE") {
    throw new Error("User account is inactive");
  }

  // Check whether the account is locked
  if (user.mfaLockedUntil && user.mfaLockedUntil > new Date()) {
    throw new Error("MFA temporarily locked. Try again later.");
  }



  // Reset expired lockout
  if (user.mfaLockedUntil && user.mfaLockedUntil <= new Date()) {
    await authRepository.resetMfaFailures(userId);
  }

  const secret = decryptSecret(user.mfaSecret);

  const result = await verify({
    secret,
    token: String(token),
  });

  if (!result.valid) {
    await authRepository.recordMfaFailure(userId);

return false;
  }

  const accepted = await authRepository.updateMfaLastUsedStep(
    userId,
    result.timeStep
  );

  if (!accepted) {
    return false;
  }

  await authRepository.resetMfaFailures(userId);

  return true;
}

async createRecoveryCodes(userId) {
  const codes = generateRecoveryCodes(10);

  const hashes = codes.map((code) =>
    hashRecoveryCode(code)
  );

  await authRepository.replaceRecoveryCodes(userId, hashes);

  return codes;
}


async verifyRecoveryCode(userId, code) {
  const user = await authRepository.findUserById(userId);

  if (!user || !user.mfaEnabled || user.status !== "ACTIVE") {
    throw new Error("MFA account unavailable");
  }

  if (user.mfaLockedUntil && user.mfaLockedUntil > new Date()) {
    throw new Error("MFA temporarily locked");
  }

  const codeHash = hashRecoveryCode(code);

  const recoveryCode = await authRepository.findRecoveryCode(
    userId,
    codeHash
  );

  if (!recoveryCode) {
  await authRepository.recordMfaFailure(userId);

  return false;
}

  const used = await authRepository.markRecoveryCodeUsed(
    recoveryCode.id
  );

  if (!used) {
    return false;
  }

  await authRepository.resetMfaFailures(userId);

  return true;
}

}

export default new MfaService();
