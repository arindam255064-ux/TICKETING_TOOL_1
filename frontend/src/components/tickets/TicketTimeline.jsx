
import {
  Paper,
  Typography,
  Box,
  Divider,
  Chip,
} from "@mui/material";

import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import PauseCircleOutlineIcon from "@mui/icons-material/PauseCircleOutline";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import AssignmentIndOutlinedIcon from "@mui/icons-material/AssignmentIndOutlined";
import MessageOutlinedIcon from "@mui/icons-material/MessageOutlined";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";

function parseDetails(details) {
  if (!details) return {};

  if (typeof details === "object") {
    return details;
  }

  try {
    return JSON.parse(details);
  } catch {
    return {};
  }
}

function getActivityTitle(activity, details) {
  if (activity.action === "STATUS_CHANGED") {
    return `Status changed to ${(details.to || "").replace(/_/g, " ")}`;
  }

  const titles = {
    RESPONSE_SLA_BREACHED: "Response SLA breached",
    RESOLUTION_SLA_BREACHED: "Resolution SLA breached",
    AUTO_ESCALATION: "Ticket automatically escalated",
    COMMENT_ADDED: "Comment added",
    TICKET_ASSIGNED: "Ticket assigned",
    ATTACHMENT_UPLOADED: "Attachment uploaded",
  };

  return titles[activity.action] ||
    activity.action?.replace(/_/g, " ") ||
    "Ticket activity";
}

function getActivityIcon(activity, details) {
  if (activity.action === "STATUS_CHANGED") {
    if (details.to === "ON_HOLD") {
      return {
        icon: <PauseCircleOutlineIcon />,
        color: "#D97706",
        background: "#FEF3C7",
      };
    }

    if (details.to === "CANCELLED") {
      return {
        icon: <CancelOutlinedIcon />,
        color: "#DC2626",
        background: "#FEE2E2",
      };
    }

    return {
      icon: <CheckCircleOutlineIcon />,
      color: "#059669",
      background: "#D1FAE5",
    };
  }

  if (activity.action?.includes("ASSIGN")) {
    return {
      icon: <AssignmentIndOutlinedIcon />,
      color: "#2563EB",
      background: "#DBEAFE",
    };
  }

  if (activity.action?.includes("COMMENT")) {
    return {
      icon: <MessageOutlinedIcon />,
      color: "#7C3AED",
      background: "#EDE9FE",
    };
  }

  if (activity.action?.includes("ATTACHMENT")) {
    return {
      icon: <AttachFileOutlinedIcon />,
      color: "#0891B2",
      background: "#CFFAFE",
    };
  }

  return {
    icon: <HistoryOutlinedIcon />,
    color: "#64748B",
    background: "#F1F5F9",
  };
}

export default function TicketTimeline({
  activities = [],
}) {
  return (
    <Paper
  elevation={0}
  sx={{
    mt: 3,
    p: 3,
    borderRadius: 4,
    border: "1px solid #E5E7EB",

    // Independent scrolling for activity history
    maxHeight: 400,
    overflowY: "auto",
    overflowX: "hidden",
  }}
>
      <Typography
        variant="h6"
        fontWeight={700}
        mb={3}
      >
        Activity Timeline
      </Typography>

      {activities.length === 0 ? (
        <Typography color="text.secondary">
          No activity found.
        </Typography>
      ) : (
        activities.map((activity, index) => {
          const details = parseDetails(activity.details);
          const visual = getActivityIcon(activity, details);

          return (
            <Box
              key={activity.id}
              display="flex"
              gap={2}
              mb={3}
            >
              {/* Activity icon and timeline line */}
              <Box
                display="flex"
                flexDirection="column"
                alignItems="center"
              >
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    bgcolor: visual.background,
                    color: visual.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {visual.icon}
                </Box>

                {index !== activities.length - 1 && (
                  <Divider
                    orientation="vertical"
                    flexItem
                    sx={{
                      minHeight: 35,
                      mt: 1,
                    }}
                  />
                )}
              </Box>

              {/* Activity details */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  fontWeight={700}
                  variant="body2"
                >
                  {getActivityTitle(activity, details)}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  sx={{ mt: 0.5 }}
                >
                  By {activity.user?.name || "System"}
                  {details.role
                    ? ` · ${details.role.replace(/_/g, " ")}`
                    : ""}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                >
                  {new Date(
                    activity.createdAt
                  ).toLocaleString()}
                </Typography>

                {activity.action === "STATUS_CHANGED" && (
                  <Box
                    sx={{
                      mt: 1,
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: "action.hover",
                    }}
                  >
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      display="block"
                    >
                      Previous status: {details.from || "-"}
                    </Typography>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                      display="block"
                    >
                      New status: {details.to || "-"}
                    </Typography>

                    {details.reason && (
                      <Typography
                        variant="body2"
                        sx={{
                          mt: 1,
                          whiteSpace: "pre-wrap",
                          wordBreak: "break-word",
                        }}
                      >
                        <strong>Reason:</strong> {details.reason}
                      </Typography>
                    )}

                    {details.to === "ON_HOLD" && (
                      <Chip
                        label="SLA Paused"
                        color="warning"
                        size="small"
                        sx={{ mt: 1 }}
                      />
                    )}

                    {details.from === "ON_HOLD" && (
                      <Chip
                        label="SLA Resumed"
                        color="success"
                        size="small"
                        sx={{ mt: 1 }}
                      />
                    )}
                  </Box>
                )}

                {activity.action !== "STATUS_CHANGED" &&
                  activity.action !== "AUTO_ESCALATION" &&
                  details.reason && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      display="block"
                      sx={{ mt: 1 }}
                    >
                      Reason: {details.reason}
                    </Typography>
                  )}
              </Box>
            </Box>
          );
        })
      )}
    </Paper>
  );
}
