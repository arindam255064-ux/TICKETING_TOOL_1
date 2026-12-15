import express from "express";

import { authenticate } from "../auth.js";
// import {
//   verifyMfaLogin,
//   beginMfaEnrollment,
//   confirmMfaEnrollment,
// } from "../controllers/auth.controller.js";
// import {
//   login,
//   me,
//   updateProfile,
//   changePassword,
// } from "../controllers/auth.controller.js";
import {
  login,
  me,
  updateProfile,
  changePassword,
  logout,
  verifyMfaLogin,
  beginMfaEnrollment,
  confirmMfaEnrollment,
} from "../controllers/auth.controller.js";
const router = express.Router();

router.post(
  "/login",
  login
);

router.post(
  "/mfa/verify-login",
  verifyMfaLogin
);

router.post(
  "/mfa/enroll",
  beginMfaEnrollment
);

router.post(
  "/mfa/confirm-enrollment",
  confirmMfaEnrollment
);


router.get(
  "/me",
  authenticate,
  me
);

router.put(
  "/profile",
  authenticate,
  updateProfile
);
router.put(
  "/change-password",
  authenticate,
  changePassword
);

router.post(
  "/logout",
  authenticate,
  logout
);
export default router;