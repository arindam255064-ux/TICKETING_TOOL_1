import { useState } from "react";
import { changePassword } from "../../api/auth.api";
import {
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  Alert,
  Box,
} from "@mui/material";

export default function ChangePassword() {

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  function handleChange(e) {

    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

  }

  async function handleSubmit() {

    setError("");
    setSuccess("");

    if (
      form.newPassword !== form.confirmPassword
    ) {
      setError("Passwords do not match");
      return;
    }

    try {

      await changePassword({
  currentPassword: form.currentPassword,
  newPassword: form.newPassword,
});

setSuccess("Password changed successfully.");

      setForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to change password."
      );

    }

  }

  return (

    <Box>

      <Typography
        variant="h4"
        fontWeight={700}
        mb={3}
      >
        Change Password
      </Typography>

      <Paper
        elevation={0}
        sx={{
          p: 4,
          borderRadius: 4,
          border: "1px solid #E5E7EB",
          maxWidth: 650,
        }}
      >

        <Stack spacing={3}>

          {error && (
            <Alert severity="error">
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success">
              {success}
            </Alert>
          )}

          <TextField
            fullWidth
            label="Current Password"
            type="password"
            name="currentPassword"
            value={form.currentPassword}
            onChange={handleChange}
          />

          <TextField
            fullWidth
            label="New Password"
            type="password"
            name="newPassword"
            value={form.newPassword}
            onChange={handleChange}
          />

          <TextField
            fullWidth
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
          />

          <Button
            variant="contained"
            size="large"
            onClick={handleSubmit}
          >
            Update Password
          </Button>

        </Stack>

      </Paper>

    </Box>

  );

}