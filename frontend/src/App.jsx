import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CircularProgress, Box } from "@mui/material";

import AppRoutes from "./routes/AppRoutes";
import { loginSuccess, logout } from "./store/authSlice";
import { getCurrentUser } from "./api/auth.api";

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
      } catch (err) {
        console.error(err);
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