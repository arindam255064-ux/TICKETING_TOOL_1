import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Avatar,
  IconButton,
  Badge,
  Chip,
} from "@mui/material";

import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";

import { useSelector } from "react-redux";

export default function Header() {
  const user = useSelector((state) => state.auth.user);

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        background: "#ffffff",
        color: "#111827",
        borderBottom: "1px solid #E5E7EB",
      }}
    >
      <Toolbar
        sx={{
          height: 72,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        {/* Left */}

        <Box>
          <Typography
            variant="h5"
            fontWeight={700}
          >
            Dashboard
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
          >
            Welcome to DCB Service Desk
          </Typography>
        </Box>

        {/* Right */}

        <Box
          display="flex"
          alignItems="center"
          gap={3}
        >
          <IconButton>
            <Badge
              color="error"
              badgeContent={3}
            >
              <NotificationsNoneIcon />
            </Badge>
          </IconButton>

          <Chip
            label={user?.role}
            color="primary"
            variant="outlined"
          />

          <Box
            display="flex"
            alignItems="center"
            gap={1.5}
          >
            <Avatar
              sx={{
                bgcolor: "#1976d2",
                width: 42,
                height: 42,
              }}
            >
              {user?.name?.charAt(0)}
            </Avatar>

            <Box>
              <Typography
                fontWeight={600}
                fontSize={14}
              >
                {user?.name}
              </Typography>

              <Typography
                fontSize={12}
                color="text.secondary"
              >
                {user?.email}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
}