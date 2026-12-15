
import { useState } from "react";

import {
  Box,
  Typography,
  Button,
  Chip,
  Paper,
  Stack,
} from "@mui/material";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import AssignmentIndRoundedIcon from "@mui/icons-material/AssignmentIndRounded";
import AutorenewRoundedIcon from "@mui/icons-material/AutorenewRounded";

import ChangeStatusDialog from "./ChangeStatusDialog";

function priorityColor(priority) {
  switch (priority?.toUpperCase()) {
    case "CRITICAL":
      return "error";
    case "HIGH":
      return "warning";
    case "MEDIUM":
      return "info";
    case "LOW":
      return "success";
    default:
      return "default";
  }
}

function statusColor(status) {
  switch (status?.toUpperCase()) {
    case "OPEN":
      return "warning";
    case "ASSIGNED":
      return "info";
    case "IN_PROGRESS":
      return "primary";
    case "RESOLVED":
      return "success";
    case "CLOSED":
      return "success";
    case "ON_HOLD":
      return "warning";
    case "CANCELLED":
      return "error";
    default:
      return "default";
  }
}

function formatLabel(value) {
  if (!value) return "Not specified";

  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function TicketActionBar({
  ticket,
  onBack,
  onAssign,
  onRefresh,
}) {
  const [openStatus, setOpenStatus] = useState(false);

  return (
    <>
      <Box sx={{ mb: 1 }}>
        {/* Back to Tickets */}
        <Button
          variant="text"
          startIcon={<ArrowBackRoundedIcon />}
          onClick={onBack}
          sx={{
            mb: 1.5,
            px: 1,
            py: 0.6,
            color: "text.secondary",
            fontWeight: 600,
            fontSize: "0.875rem",
            textTransform: "none",
            borderRadius: 2,
            backgroundColor: "transparent",
            boxShadow: "none",
            "&:hover": {
              backgroundColor: "action.hover",
              color: "primary.main",
            },
          }}
        >
          Back to Tickets
        </Button>

        {/* Main Ticket Header */}
        <Paper
          elevation={0}
          sx={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 3,
            p: { xs: 2, sm: 2.5 },
            color: "#FFFFFF",
            background:
              "linear-gradient(110deg, #17365D 0%, #1B477A 65%, #2563EB 100%)",
            border: "1px solid rgba(255,255,255,0.12)",
            boxShadow: "0 5px 16px rgba(23,54,93,0.13)",
            "&::after": {
              content: '""',
              position: "absolute",
              width: 170,
              height: 170,
              borderRadius: "50%",
              right: -65,
              top: -110,
              bgcolor: "rgba(255,255,255,0.055)",
              pointerEvents: "none",
            },
          }}
        >
          <Box sx={{ position: "relative", zIndex: 1 }}>
            {/* Ticket Information */}
            <Stack
              direction={{ xs: "column", sm: "row" }}
              alignItems={{ xs: "flex-start", sm: "center" }}
              justifyContent="space-between"
              spacing={1.5}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  sx={{
                    fontSize: 10,
                    fontWeight: 800,
                    letterSpacing: 1.5,
                    color: "rgba(255,255,255,0.68)",
                    mb: 0.5,
                  }}
                >
                  TICKET DETAILS
                </Typography>

                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 800,
                    letterSpacing: "-0.5px",
                    fontSize: { xs: "1.2rem", sm: "1.5rem" },
                    overflowWrap: "anywhere",
                  }}
                >
                  {ticket.ticketNumber}
                </Typography>

                <Typography
                  variant="body2"
                  sx={{
                    mt: 0.4,
                    color: "rgba(255,255,255,0.78)",
                    fontWeight: 500,
                  }}
                >
                  {ticket.title}
                </Typography>
              </Box>

              {/* Status and Priority */}
              <Stack
                direction="row"
                flexWrap="wrap"
                gap={1}
                alignItems="center"
              >
                <Chip
                  label={formatLabel(ticket.status)}
                  color={statusColor(ticket.status)}
                  size="small"
                  sx={{
                    fontWeight: 800,
                    borderRadius: 1.5,
                  }}
                />

                <Chip
                  label={`${formatLabel(ticket.priority)} Priority`}
                  color={priorityColor(ticket.priority)}
                  size="small"
                  sx={{
                    fontWeight: 800,
                    borderRadius: 1.5,
                  }}
                />
              </Stack>
            </Stack>

            {/* Divider */}
            <Box
              sx={{
                height: "1px",
                bgcolor: "rgba(255,255,255,0.17)",
                my: 2,
              }}
            />

            {/* Ticket Actions */}
            <Stack
              direction="row"
              spacing={1}
              flexWrap="wrap"
              useFlexGap
            >
              <Button
                variant="contained"
                size="small"
                startIcon={<AssignmentIndRoundedIcon />}
                onClick={onAssign}
                sx={{
                  px: 2,
                  py: 0.8,
                  bgcolor: "#FFFFFF",
                  color: "#17365D",
                  fontWeight: 800,
                  fontSize: "0.8rem",
                  textTransform: "none",
                  borderRadius: 2,
                  boxShadow: "none",
                  "&:hover": {
                    bgcolor: "#EAF2FF",
                    boxShadow: "none",
                  },
                }}
              >
                Assign
              </Button>

              <Button
                variant="outlined"
                size="small"
                startIcon={<AutorenewRoundedIcon />}
                onClick={() => setOpenStatus(true)}
                sx={{
                  px: 2,
                  py: 0.8,
                  color: "#FFFFFF",
                  borderColor: "rgba(255,255,255,0.5)",
                  fontWeight: 800,
                  fontSize: "0.8rem",
                  textTransform: "none",
                  borderRadius: 2,
                  "&:hover": {
                    borderColor: "#FFFFFF",
                    bgcolor: "rgba(255,255,255,0.1)",
                  },
                }}
              >
                Select Status
              </Button>
            </Stack>
          </Box>
        </Paper>
      </Box>

      {/* Change Status Dialog */}
      <ChangeStatusDialog
        open={openStatus}
        onClose={() => setOpenStatus(false)}
        ticketId={ticket.id}
        currentStatus={ticket.status}
        onUpdated={() => {
          setOpenStatus(false);

          if (onRefresh) {
            onRefresh();
          }
        }}
      />
    </>
  );
}
