
import {
  Drawer,
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
} from "@mui/material";

import {
  DashboardRounded,
  PeopleRounded,
  BusinessRounded,
  GroupsRounded,
  AdminPanelSettingsRounded,
  VpnKeyRounded,
  ConfirmationNumberRounded,
  AssessmentRounded,
  LogoutRounded,
} from "@mui/icons-material";

import { Link, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../store/authSlice";

const drawerWidth = 260;

export default function Sidebar() {
  const dispatch = useDispatch();
  const location = useLocation();

  const permissions = useSelector(
    (state) => state.auth.permissions || []
  );

  const hasPermission = (permission) =>
    permissions.includes(permission);

  const menus = [
    {
      title: "Dashboard",
      icon: <DashboardRounded />,
      path: "/dashboard",
      permission: "dashboard.view",
    },
    {
      title: "Users",
      icon: <PeopleRounded />,
      path: "/users",
      permission: "user.view",
    },
    {
      title: "Departments",
      icon: <BusinessRounded />,
      path: "/departments",
      permission: "department.view",
    },
    {
      title: "Teams",
      icon: <GroupsRounded />,
      path: "/teams",
      permission: "team.view",
    },
    {
      title: "Roles",
      icon: <AdminPanelSettingsRounded />,
      path: "/roles",
      permission: "role.view",
    },
    {
      title: "Permission Sets",
      icon: <VpnKeyRounded />,
      path: "/permission-sets",
      permission: "permission_set.view",
    },
    {
      title: "Tickets",
      icon: <ConfirmationNumberRounded />,
      path: "/tickets",
      permission: "ticket.view",
    },
    {
      title: "Reports",
      icon: <AssessmentRounded />,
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
          boxSizing: "border-box",
          borderRight: "1px solid #E5E7EB",
          bgcolor: "#FFFFFF",
        },
      }}
    >
      {/* Logo */}
      <Box
        sx={{
          p: 3,
          borderBottom: "1px solid #E5E7EB",
        }}
      >
        <Typography
          variant="h4"
          fontWeight={800}
          color="primary"
        >
          DCB
        </Typography>

        <Typography
          color="text.secondary"
          letterSpacing={2}
        >
          SERVICE DESK
        </Typography>
      </Box>

      {/* Menu */}
      <List
        sx={{
          px: 2,
          py: 2,
          flexGrow: 1,
        }}
      >
        {menus
          .filter((menu) => hasPermission(menu.permission))
          .map((menu) => {
            const active = location.pathname === menu.path;

            return (
              <ListItemButton
                key={menu.title}
                component={Link}
                to={menu.path}
                sx={{
                  borderRadius: 3,
                  mb: 1,
                  py: 1.4,

                  bgcolor: active
                    ? "#005BAC"
                    : "transparent",

                  color: active
                    ? "#fff"
                    : "#334155",

                  transition: ".25s",

                  "&:hover": {
                    bgcolor: active
                      ? "#005BAC"
                      : "#F1F5F9",
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: active
                      ? "#fff"
                      : "#64748B",
                    minWidth: 40,
                  }}
                >
                  {menu.icon}
                </ListItemIcon>

                <ListItemText
                  primary={menu.title}
                  primaryTypographyProps={{
                    fontWeight: active ? 700 : 500,
                  }}
                />
              </ListItemButton>
            );
          })}
      </List>

      <Divider />

      {/* Logout */}
      <Box
        sx={{
          p: 2,
        }}
      >
        <ListItemButton
          component={Link}
          to="/"
          onClick={() => dispatch(logout())}
          sx={{
            borderRadius: 3,
            color: "#EF4444",

            "&:hover": {
              bgcolor: "#FEF2F2",
            },
          }}
        >
          <ListItemIcon
            sx={{
              color: "#EF4444",
            }}
          >
            <LogoutRounded />
          </ListItemIcon>

          <ListItemText primary="Logout" />
        </ListItemButton>
      </Box>
    </Drawer>
  );
}
