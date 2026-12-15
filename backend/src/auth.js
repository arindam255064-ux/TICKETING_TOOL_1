
import jwt from "jsonwebtoken";
import authRepository from "./repositories/auth.repository.js";

export async function authenticate(req, res, next) {
  const h = req.headers.authorization || "";
  const t = h.startsWith("Bearer ") ? h.slice(7) : null;

  if (!t) {
    return res.status(401).json({
      message: "Authentication required",
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(t, process.env.JWT_SECRET);

    if (decoded.tokenUse !== "access") {
      return res.status(401).json({
        message: "Valid application access token required",
      });
    }
  } catch {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }

  try {
    const session = await authRepository.findValidSession(t);

    if (!session || session.userId !== decoded.id) {
      return res.status(401).json({
        message: "Session expired or revoked. Please log in again.",
      });
    }

    req.user = decoded;
    next();
  } catch (error) {
    console.error("Session validation error:", error);

    return res.status(500).json({
      message: "Unable to validate authentication session",
    });
  }
}
