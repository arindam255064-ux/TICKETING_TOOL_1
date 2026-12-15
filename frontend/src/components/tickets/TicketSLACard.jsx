
import { useEffect, useState } from "react";

import {
  Paper,
  Typography,
  Grid,
  Chip,
  Divider,
  LinearProgress,
  Box,
  Stack,
} from "@mui/material";

import { getSlaStatus } from "../../utils/sla";

export default function TicketSLACard({ ticket }) {
  const [, setTick] = useState(0);

  // Refresh SLA countdown every second
  useEffect(() => {
    const interval = setInterval(() => {
      setTick((v) => v + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Cancelled ticket
  if (ticket.status === "CANCELLED") {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 2,
          borderRadius: 3,
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <Typography fontWeight={700} mb={1.5}>
          SLA Information
        </Typography>

        <Chip
          label="Cancelled"
          color="error"
          size="small"
          sx={{ mb: 1 }}
        />

        <Typography
          variant="body2"
          color="text.secondary"
        >
          This ticket has been cancelled. No SLA is applicable.
        </Typography>
      </Paper>
    );
  }

  const response = getSlaStatus(
  ticket.createdAt,
  ticket.responseDueAt,
  ticket.status,
  ticket.firstResponseAt,
  ticket.slaPausedAt
);

  const resolution = getSlaStatus(
  ticket.createdAt,
  ticket.resolutionDueAt,
  ticket.status,
  null,
  ticket.slaPausedAt
);

  // Format deadline
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString([], {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Individual SLA panel
  const renderSla = (label, sla, dueDate) => (
    <Box
      sx={{
        p: 1.5,
        borderRadius: 2.5,
        bgcolor: "action.hover",
        height: "100%",
        minWidth: 0,
      }}
    >
      <Typography
        variant="body2"
        fontWeight={700}
        mb={1}
      >
        {label}
      </Typography>

      <Chip
        label={sla.text}
        color={sla.color}
        size="small"
        sx={{
          height: 23,
          fontSize: "0.7rem",
          mb: 1.5,
          maxWidth: "100%",
        }}
      />

      <Typography
        variant="h5"
        fontWeight={700}
        sx={{ mb: 1 }}
      >
        {Math.round(sla.progress)}%
      </Typography>

      <LinearProgress
        variant="determinate"
        value={Math.min(100, Math.max(0, sla.progress))}
        color={sla.color}
        sx={{
          height: 6,
          borderRadius: 5,
          mb: 1,
        }}
      />

      <Typography
        variant="caption"
        color="text.secondary"
        display="block"
      >
        Remaining
      </Typography>

      <Typography
        variant="caption"
        color="text.secondary"
        display="block"
        sx={{
          mt: 1,
          lineHeight: 1.5,
          overflowWrap: "anywhere",
        }}
      >
        Due: {formatDate(dueDate)}
      </Typography>
    </Box>
  );

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        borderRadius: 3,
        border: "1px solid",
        borderColor: "divider",
        height: "100%",
      }}
    >
      {/* HEADER */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        mb={2}
      >
        <Typography
          variant="subtitle1"
          fontWeight={700}
        >
          SLA Information
        </Typography>

        <Chip
          label={
            ticket.status === "ON_HOLD"
              ? "SLA Paused"
              : response.color === "error" ||
                resolution.color === "error"
              ? "Attention Required"
              : response.color === "warning" ||
                resolution.color === "warning"
              ? "At Risk"
              : "On Track"
          }
          color={
            ticket.status === "ON_HOLD"
              ? "warning"
              : response.color === "error" ||
                resolution.color === "error"
              ? "error"
              : response.color === "warning" ||
                resolution.color === "warning"
              ? "warning"
              : "success"
          }
          size="small"
        />
      </Stack>

      {/* SLA PANELS */}
      <Grid container spacing={1.5}>
        <Grid size={{ xs: 12, sm: 6 }}>
          {renderSla(
            "Response SLA",
            response,
            ticket.responseDueAt
          )}
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          {renderSla(
            "Resolution SLA",
            resolution,
            ticket.resolutionDueAt
          )}
        </Grid>
      </Grid>

      {/* ESCALATION FOOTER */}
      <Divider sx={{ my: 1.5 }} />

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={1}
      >
        <Box>
          <Typography
            variant="caption"
            color="text.secondary"
          >
            Escalation Level
          </Typography>

          <Typography
            variant="body2"
            fontWeight={700}
          >
            Level {ticket.escalationLevel ?? 0}
          </Typography>
        </Box>

        <Chip
          label={
            ticket.escalationLevel > 0
              ? "Escalated"
              : "Not Escalated"
          }
          color={
            ticket.escalationLevel > 0
              ? "error"
              : "success"
          }
          size="small"
        />
      </Stack>
    </Paper>
  );
}
