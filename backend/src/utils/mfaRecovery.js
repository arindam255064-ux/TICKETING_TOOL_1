import crypto from "node:crypto";

export function generateRecoveryCodes(count = 10) {
  const codes = [];

  for (let i = 0; i < count; i++) {
    const code = crypto.randomBytes(6).toString("hex").toUpperCase();
    codes.push(`${code.slice(0, 6)}-${code.slice(6)}`);
  }

  return codes;
}

export function hashRecoveryCode(code) {
  const normalized = String(code)
    .replace(/-/g, "")
    .trim()
    .toUpperCase();

  return crypto
    .createHash("sha256")
    .update(normalized)
    .digest("hex");
}
