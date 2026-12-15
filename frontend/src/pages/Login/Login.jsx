
import { useState } from "react";

import {
  Box,
  Paper,
  TextField,
  Typography,
  Button,
  Alert,
  Stack,
  Divider,
} from "@mui/material";
import {
  login,
  beginMfaEnrollment,
  confirmMfaEnrollment,
  verifyMfaLogin,
  verifyRecoveryCode,
  getMyPermissions,
} from "../../api/auth.api";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  loginSuccess,
  setEffectivePermissions,
  logout,
} from "../../store/authSlice";


export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [mfaToken, setMfaToken] = useState("");
  const [qrCode, setQrCode] = useState("");
  const [manualKey, setManualKey] = useState("");

  const [otp, setOtp] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [useRecovery, setUseRecovery] = useState(false);

  const [recoveryCodes, setRecoveryCodes] = useState([]);

  const finishLogin = async (data) => {
  dispatch(loginSuccess(data));

  try {
    const permissionData = await getMyPermissions();

    dispatch(setEffectivePermissions(permissionData));

    toast.success("Login successful");
    navigate("/dashboard");
  } catch (err) {
    dispatch(logout());

    toast.error(
      err.response?.data?.message ||
      "Unable to load your permissions. Please try again."
    );
  }
};
  const handleLogin = async () => {
    try {
      setLoading(true);

      const data = await login(email, password);
//       window.alert(
//   "Login response received.\n" +
//   "Token: " + (!!data?.token) + "\n" +
//   "User: " + (!!data?.user) + "\n" +
//   "Keys: " + Object.keys(data || {}).join(", ")
// );
      if (data.token && data.user) {
        finishLogin(data);
        return;
      }

      if (data.enrollmentRequired) {
        setMfaToken(data.mfaToken);

        const enrollment = await beginMfaEnrollment(
          data.mfaToken
        );

        setQrCode(enrollment.qrCodeDataUrl);
        setManualKey(enrollment.manualEntryKey);

        setStage("enroll");
        return;
      }

      if (data.mfaRequired) {
        setMfaToken(data.mfaToken);
        setStage("verify");
        return;
      }

      throw new Error("Unexpected authentication response");
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollment = async () => {
    try {
      setLoading(true);

      const data = await confirmMfaEnrollment(
        mfaToken,
        otp
      );

      setMfaToken(data.mfaToken);
      setRecoveryCodes(data.recoveryCodes || []);
      setOtp("");
      setStage("recovery");

      toast.success("MFA enrollment successful");
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        "MFA enrollment failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleMfaVerification = async () => {
    try {
      setLoading(true);

      const data = useRecovery
        ? await verifyRecoveryCode(mfaToken, recoveryCode)
        : await verifyMfaLogin(mfaToken, otp);

      finishLogin(data);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        "Authentication verification failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f4f6f8",
        p: 2,
      }}
    >
      <Paper
        elevation={5}
        sx={{
          width: "100%",
          maxWidth: 440,
          padding: 4,
        }}
      >
        <Typography
          variant="h4"
          align="center"
          mb={3}
        >
          DCB Ticketing Portal
        </Typography>

        {stage === "login" && (
          <>
            <Typography variant="h6" mb={2}>
              Sign in
            </Typography>

            <TextField
              label="Email"
              fullWidth
              margin="normal"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <TextField
              label="Password"
              type="password"
              fullWidth
              margin="normal"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleLogin();
              }}
            />

            <Button
              variant="contained"
              fullWidth
              sx={{ mt: 3 }}
              onClick={handleLogin}
              disabled={loading || !email || !password}
            >
              {loading ? "Please wait..." : "Login"}
            </Button>
          </>
        )}

        {stage === "enroll" && (
          <Stack spacing={2}>
            <Typography variant="h6">
              Set up Google Authenticator
            </Typography>

            <Alert severity="info">
              Scan this QR code using Google Authenticator.
            </Alert>

            {qrCode && (
              <Box textAlign="center">
                <img
                  src={qrCode}
                  alt="Google Authenticator QR Code"
                  style={{
                    width: 210,
                    height: 210,
                  }}
                />
              </Box>
            )}

            <Typography variant="body2">
              Can't scan the QR code? Enter this setup key manually:
            </Typography>

            <Paper
              variant="outlined"
              sx={{ p: 2, textAlign: "center", overflowWrap: "anywhere" }}
            >
              <Typography fontWeight="bold">
                {manualKey}
              </Typography>
            </Paper>

            <Divider />

            <TextField
              label="Six-digit authenticator code"
              fullWidth
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              inputProps={{
                maxLength: 6,
                inputMode: "numeric",
              }}
            />

            <Button
              variant="contained"
              fullWidth
              onClick={handleEnrollment}
              disabled={loading || otp.length !== 6}
            >
              {loading ? "Verifying..." : "Verify and Enable MFA"}
            </Button>
          </Stack>
        )}

        {stage === "recovery" && (
          <Stack spacing={2}>
            <Typography variant="h6">
              Save Your Recovery Codes
            </Typography>

            <Alert severity="warning">
              These codes are displayed only once.
              Save them securely. Each code can be used once.
            </Alert>

            <Paper variant="outlined" sx={{ p: 2 }}>
              <Stack spacing={1}>
                {recoveryCodes.map((code, index) => (
                  <Typography
                    key={index}
                    textAlign="center"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    {code}
                  </Typography>
                ))}
              </Stack>
            </Paper>

            <Button
              variant="outlined"
              onClick={() =>
                navigator.clipboard.writeText(
                  recoveryCodes.join("\n")
                )
              }
            >
              Copy Recovery Codes
            </Button>

            <Button
              variant="contained"
              onClick={() => {
                setRecoveryCodes([]);
                setStage("verify");
              }}
            >
              I've Saved My Codes – Continue
            </Button>
          </Stack>
        )}

        {stage === "verify" && (
          <Stack spacing={2}>
            <Typography variant="h6">
              Multi-Factor Authentication
            </Typography>

            <Alert severity="info">
              {useRecovery
                ? "Enter one of your unused recovery codes."
                : "Enter the six-digit code from Google Authenticator."}
            </Alert>

            {!useRecovery ? (
              <TextField
                label="Authenticator OTP"
                fullWidth
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                inputProps={{
                  maxLength: 6,
                  inputMode: "numeric",
                }}
              />
            ) : (
              <TextField
                label="Recovery code"
                fullWidth
                value={recoveryCode}
                onChange={(e) => setRecoveryCode(e.target.value)}
              />
            )}

            <Button
              variant="contained"
              fullWidth
              onClick={handleMfaVerification}
              disabled={
                loading ||
                (useRecovery
                  ? !/^[A-Fa-f0-9]{6}-[A-Fa-f0-9]{6}$/.test(recoveryCode)
                  : otp.length !== 6)
              }
            >
              {loading ? "Verifying..." : "Verify and Login"}
            </Button>

            <Button
              variant="text"
              onClick={() => {
                setUseRecovery(!useRecovery);
                setOtp("");
                setRecoveryCode("");
              }}
            >
              {useRecovery
                ? "Use Google Authenticator instead"
                : "Lost your phone? Use a recovery code"}
            </Button>
          </Stack>
        )}
      </Paper>
    </Box>
  );
}
