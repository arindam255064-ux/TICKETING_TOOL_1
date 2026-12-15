import {
  Paper,
  Typography,
  Button,
  Box,
  Avatar,
} from "@mui/material";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import WavingHandRoundedIcon from "@mui/icons-material/WavingHandRounded";
import { useSelector } from "react-redux";

export default function DashboardHeader({
  title,
  subtitle,
  buttonText,
  onButtonClick,
}) {

  const user = useSelector(
    (state) => state.auth.user
  );

  return (

    <Paper
  sx={{
    width: "100%",
    p: 4,
    mb: 4,
    borderRadius: 5,
    background:
      "linear-gradient(135deg,#005BAC 0%,#0F6CBD 100%)",
    color: "#fff",
    overflow: "hidden",
    position: "relative",

    "&::before": {
      content: '""',
      position: "absolute",
      width: 280,
      height: 280,
      borderRadius: "50%",
      background: "rgba(255,255,255,.08)",
      top: -120,
      right: -80,
    },
  }}
>

      <Box
  sx={{
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 3,
  }}
>

        {/* Left */}

        <Box
          sx={{
            display: "flex",
            gap: 3,
            alignItems: "center",
            zIndex: 1,
          }}
        >

          <Avatar
            sx={{
              width: 72,
              height: 72,
              bgcolor: "rgba(255,255,255,.18)",
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            {user?.name?.charAt(0)}
          </Avatar>

          <Box>

            <Typography
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                opacity: .9,
              }}
            >
              <WavingHandRoundedIcon />
              Welcome Back
            </Typography>

            <Typography
              variant="h4"
              fontWeight={700}
              mt={1}
            >
              {title}
            </Typography>

            <Typography
              sx={{
                mt: 1,
                opacity: .9,
              }}
            >
              {subtitle}
            </Typography>

          </Box>

        </Box>

        {/* Right */}

        <Button
          size="large"
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={onButtonClick}
          sx={{
            bgcolor: "#fff",
            color: "#005BAC",
            px: 4,
            py: 1.5,
            fontWeight: 700,

            "&:hover": {
              bgcolor: "#F3F4F6",
            },
          }}
        >
          {buttonText}
        </Button>

      </Box>

    </Paper>

  );

}