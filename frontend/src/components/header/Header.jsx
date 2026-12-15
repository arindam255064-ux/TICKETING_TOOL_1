
import { useState } from "react";
import api from "../../api/axios";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import ProfileDialog from "../../pages/Profile/Profile";
import ChangePasswordDialog from "../../pages/Profile/ChangePassword";
import NotificationBell from "../NotificationBell";

import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  Avatar,
  Divider,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material";

import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import LockResetRoundedIcon from "@mui/icons-material/LockResetRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";

import { logout } from "../../store/authSlice";

const drawerWidth = 260;

export default function Header() {
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);

  const [anchorEl, setAnchorEl] = useState(null);

  const open = Boolean(anchorEl);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  // Server-side logout followed by frontend logout
  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Server logout failed:", error);
    } finally {
      dispatch(logout());
      handleMenuClose();
    }
  };

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: `calc(100% - ${drawerWidth}px)`,
          ml: `${drawerWidth}px`,
          bgcolor: "#FFFFFF",
          color: "#111827",
          borderBottom: "1px solid #E5E7EB",
          boxShadow: "none",
        }}
      >
        <Toolbar
          sx={{
            height: 72,
            px: 4,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          {/* Left */}

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="h5" fontWeight={700}>
              DCB Service Desk
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Enterprise Ticket Management Portal
            </Typography>
          </Box>

          {/* Right */}

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 3,
              ml: { xs: 3, md: 6 },
              flexShrink: 0,
            }}
          >
            {/* Notifications */}

            <NotificationBell />

            <Divider orientation="vertical" flexItem />

            {/* Profile Menu Trigger */}

            <Box
              onClick={handleMenuOpen}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                cursor: "pointer",
                px: 1.5,
                py: 1,
                borderRadius: 3,
                transition: ".2s",
                "&:hover": {
                  bgcolor: "#F8FAFC",
                },
              }}
            >
              <Avatar
                sx={{
                  bgcolor: "#005BAC",
                  width: 46,
                  height: 46,
                  fontWeight: 700,
                }}
              >
                {user?.name?.charAt(0)}
              </Avatar>

              <Box>
                <Typography fontWeight={700}>
                  {user?.name}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  {user?.email}
                </Typography>
              </Box>

              <KeyboardArrowDownRoundedIcon />
            </Box>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Profile Menu */}

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleMenuClose}
        PaperProps={{
          elevation: 8,
          sx: {
            mt: 1.5,
            width: 270,
            borderRadius: 3,
          },
        }}
      >
        {/* User Information */}

        <Box
          sx={{
            p: 2,
            borderBottom: "1px solid #E5E7EB",
          }}
        >
          <Typography fontWeight={700}>
            {user?.name}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            {user?.email}
          </Typography>
        </Box>

        {/* My Profile */}

        <MenuItem
          component={Link}
          to="/profile"
          onClick={handleMenuClose}
        >
          <ListItemIcon>
            <PersonOutlineRoundedIcon />
          </ListItemIcon>

          <ListItemText primary="My Profile" />
        </MenuItem>

        {/* Change Password */}

        <MenuItem
          component={Link}
          to="/profile/change-password"
          onClick={handleMenuClose}
        >
          <ListItemIcon>
            <LockResetRoundedIcon />
          </ListItemIcon>

          <ListItemText primary="Change Password" />
        </MenuItem>

        <Divider />

        {/* Logout */}

        <MenuItem
          onClick={handleLogout}
          sx={{
            color: "#DC2626",
          }}
        >
          <ListItemIcon>
            <LogoutRoundedIcon
              sx={{
                color: "#DC2626",
              }}
            />
          </ListItemIcon>

          <ListItemText primary="Logout" />
        </MenuItem>
      </Menu>
    </>
  );
}
