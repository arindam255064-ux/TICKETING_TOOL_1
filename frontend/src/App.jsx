import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CircularProgress, Box } from "@mui/material";
import {
  getCurrentUser,
  getMyPermissions,
} from "./api/auth.api";
import AppRoutes from "./routes/AppRoutes";
import {
  loginSuccess,
  setEffectivePermissions,
  logout,
} from "./store/authSlice";


export default function App() {
  const dispatch = useDispatch();

  const token = useSelector((state) => state.auth.token);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
  if (!token) {
    setLoading(false);
    return;
  }

  try {
    const user = await getCurrentUser();

    dispatch(
      loginSuccess({
        token,
        user,
      })
    );

    const permissionData = await getMyPermissions();

    dispatch(setEffectivePermissions(permissionData));
  } catch (err) {
    console.error("Session restoration failed:", err);
    dispatch(logout());
  } finally {
    setLoading(false);
  }
}

    restoreSession();
  }, [dispatch, token]);

  if (loading) {
    return (
      <Box
        sx={{
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return <AppRoutes />;
}