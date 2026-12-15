import {
  Paper,
  Typography,
  Box,
} from "@mui/material";

import {
  Add,
  ConfirmationNumber,
  People,
  Assessment,
  ArrowForwardIos,
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";

const actions = [
  {
    title: "Create Ticket",
    subtitle: "Raise a new support request",
    icon: <Add />,
    color: "#2563EB",
    path: "/tickets?create=true",
  },
  {
    title: "View Tickets",
    subtitle: "Manage existing tickets",
    icon: <ConfirmationNumber />,
    color: "#F59E0B",
    path: "/tickets",
  },
  {
    title: "Manage Users",
    subtitle: "Users & permissions",
    icon: <People />,
    color: "#16A34A",
    path: "/users",
  },
  {
    title: "Reports",
    subtitle: "Analytics & SLA",
    icon: <Assessment />,
    color: "#8B5CF6",
    path: "/reports",
  },
];

export default function QuickActions() {
  const navigate = useNavigate();

  return (
    <Paper
      sx={{
        p: 3,
        borderRadius: 3,
        height: "100%",
      }}
    >
      <Typography
        variant="h6"
        fontWeight={700}
        mb={3}
      >
        Quick Actions
      </Typography>

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        {actions.map((action) => (
          <Box
            key={action.title}
            onClick={() => navigate(action.path)}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              p: 2,
              borderRadius: 3,
              border: "1px solid #E5E7EB",
              cursor: "pointer",
              transition: ".25s",

              "&:hover": {
                background: "#F8FAFC",
                borderColor: action.color,
                transform: "translateX(4px)",
              },
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  bgcolor: `${action.color}20`,
                  color: action.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",

                  "& svg": {
                    fontSize: 28,
                  },
                }}
              >
                {action.icon}
              </Box>

              <Box>
                <Typography fontWeight={600}>
                  {action.title}
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  {action.subtitle}
                </Typography>
              </Box>
            </Box>

            <ArrowForwardIos
              sx={{
                fontSize: 16,
                color: "#9CA3AF",
              }}
            />
          </Box>
        ))}
      </Box>
    </Paper>
  );
}