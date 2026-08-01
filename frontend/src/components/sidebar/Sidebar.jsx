import {
  Drawer,
  Toolbar,
  Typography,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
} from "@mui/material";

import {
  Dashboard,
  People,
  Business,
  Groups,
  AdminPanelSettings,
  Security,
  ConfirmationNumber,
  Assessment,
  Logout,
} from "@mui/icons-material";

import { Link, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../store/authSlice";

const drawerWidth = 260;

export default function Sidebar() {
  const dispatch = useDispatch();
  const location = useLocation();

  const permissions = useSelector(
    (state) => state.auth.permissions
  );

  const has = (permission) =>
    permissions.includes(permission);

  const menus = [
    {
      text: "Dashboard",
      icon: <Dashboard />,
      path: "/dashboard",
      permission: "dashboard.view",
    },
    {
      text: "Users",
      icon: <People />,
      path: "/users",
      permission: "user.view",
    },
    {
      text: "Departments",
      icon: <Business />,
      path: "/departments",
      permission: "department.view",
    },
    {
      text: "Teams",
      icon: <Groups />,
      path: "/teams",
      permission: "team.view",
    },
    {
      text: "Roles",
      icon: <AdminPanelSettings />,
      path: "/roles",
      permission: "role.view",
    },
    {
      text: "Permissions",
      icon: <Security />,
      path: "/permissions",
      permission: "permission.view",
    },
    {
      text: "Tickets",
      icon: <ConfirmationNumber />,
      path: "/tickets",
      permission: "ticket.view",
    },
    {
      text: "Reports",
      icon: <Assessment />,
      path: "/reports",
      permission: "report.view",
    },
  ];

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,

        "& .MuiDrawer-paper": {
          width: drawerWidth,
          background: "#0F172A",
          color: "#fff",
          borderRight: "none",
          boxShadow: "4px 0 20px rgba(0,0,0,.15)",
          display: "flex",
          justifyContent: "space-between",
        },
      }}
    >
      <Box>

        <Toolbar
          sx={{
            height: 80,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            borderBottom: "1px solid rgba(255,255,255,.08)",
          }}
        >
          <Typography
            variant="h6"
            fontWeight="bold"
            letterSpacing={1}
          >
            DCB SERVICE DESK
          </Typography>
        </Toolbar>

        <List sx={{ mt: 2 }}>

          {menus
            .filter((m) => has(m.permission))
            .map((menu) => {

              const active =
                location.pathname === menu.path;

              return (
                <ListItemButton
                  key={menu.text}
                  component={Link}
                  to={menu.path}
                  sx={{
                    mx: 2,
                    my: .5,
                    borderRadius: 2,
                    py: 1.3,

                    background: active
                      ? "#2563EB"
                      : "transparent",

                    "&:hover": {
                      background: active
                        ? "#2563EB"
                        : "rgba(255,255,255,.08)",
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      color: "#fff",
                      minWidth: 42,
                    }}
                  >
                    {menu.icon}
                  </ListItemIcon>

                  <ListItemText
                    primary={menu.text}
                    primaryTypographyProps={{
                      fontWeight: active ? 700 : 500,
                    }}
                  />
                </ListItemButton>
              );

            })}

        </List>

      </Box>

      <Box sx={{ p: 2 }}>

        <ListItemButton
          onClick={() => dispatch(logout())}
          component={Link}
          to="/"
          sx={{
            borderRadius: 2,

            "&:hover": {
              background: "#DC2626",
            },
          }}
        >
          <ListItemIcon sx={{ color: "#fff" }}>
            <Logout />
          </ListItemIcon>

          <ListItemText
            primary="Logout"
          />
        </ListItemButton>

      </Box>

    </Drawer>
  );
}