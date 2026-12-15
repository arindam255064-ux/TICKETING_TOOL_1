
import { useState } from "react";

import {
  Paper,
  Typography,
  Grid,
  Divider,
  Box,
  IconButton,
  Collapse,
} from "@mui/material";

import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";

export default function TicketInfoCard({ ticket }) {
  const [detailsOpen, setDetailsOpen] = useState(false);

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 4,
        border: "1px solid #E5E7EB",
      }}
    >
      <Typography
        variant="h6"
        fontWeight={700}
        mb={2}
      >
        Ticket Information
      </Typography>

      <Grid container spacing={2}>

        {/* Ticket Number */}
        <Grid size={{ xs: 6 }}>
          <Typography color="text.secondary">
            Ticket Number
          </Typography>
          <Typography mt={1} fontWeight={500}>
            {ticket.ticketNumber || "-"}
          </Typography>
        </Grid>

        {/* Status */}
        <Grid size={{ xs: 6 }}>
          <Typography color="text.secondary">
            Status
          </Typography>
          <Typography mt={1} fontWeight={500}>
            {ticket.status || "-"}
          </Typography>
        </Grid>

        {/* Priority */}
        <Grid size={{ xs: 6 }}>
          <Typography color="text.secondary">
            Priority
          </Typography>
          <Typography mt={1} fontWeight={500}>
            {ticket.priority || "-"}
          </Typography>
        </Grid>

        {/* Category */}
        <Grid size={{ xs: 6 }}>
          <Typography color="text.secondary">
            Category
          </Typography>
          <Typography mt={1} fontWeight={500}>
            {ticket.category || "-"}
          </Typography>
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Divider />
        </Grid>

        {/* Single Expand / Collapse Section */}
        <Grid size={{ xs: 12 }}>

          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            onClick={() => setDetailsOpen(!detailsOpen)}
            sx={{
              cursor: "pointer",
              py: 0.5,
            }}
            role="button"
            tabIndex={0}
            aria-expanded={detailsOpen}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setDetailsOpen(!detailsOpen);
              }
            }}
          >
            <Typography fontWeight={600}>
              Server & Application Details
            </Typography>

            <IconButton
              size="small"
              aria-label="Show or hide server and application details"
              sx={{
                transform: detailsOpen
                  ? "rotate(180deg)"
                  : "rotate(0deg)",
                transition: "transform 0.3s ease",
              }}
            >
              <KeyboardArrowDownIcon />
            </IconButton>
          </Box>

          <Collapse in={detailsOpen} timeout="auto">

            <Grid
              container
              spacing={2}
              sx={{ pt: 2, pb: 1 }}
            >

              {/* Server Details */}
              <Grid size={{ xs: 12 }}>
                <Typography color="text.secondary">
                  Server Details
                </Typography>

                <Typography
                  mt={1}
                  fontWeight={500}
                  sx={{
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                  }}
                >
                  {ticket.serverDetails || "-"}
                </Typography>
              </Grid>

              {/* Application Name */}
              <Grid size={{ xs: 6 }}>
                <Typography color="text.secondary">
                  Application Name
                </Typography>

                <Typography
                  mt={1}
                  fontWeight={500}
                  sx={{ wordBreak: "break-word" }}
                >
                  {ticket.applicationName || "-"}
                </Typography>
              </Grid>

              {/* Application Owner */}
              <Grid size={{ xs: 6 }}>
                <Typography color="text.secondary">
                  Application Owner
                </Typography>

                <Typography
                  mt={1}
                  fontWeight={500}
                  sx={{ wordBreak: "break-word" }}
                >
                  {ticket.applicationOwner || "-"}
                </Typography>
              </Grid>

            </Grid>

          </Collapse>

        </Grid>

        <Grid size={{ xs: 12 }}>
          <Divider />
        </Grid>

        {/* Concerned Team */}
        <Grid size={{ xs: 6 }}>
          <Typography color="text.secondary">
            Concerned Team
          </Typography>

          <Typography mt={1} fontWeight={500}>
            {ticket.assignedTeam?.name || "-"}
          </Typography>
        </Grid>

        {/* Created By */}
        <Grid size={{ xs: 6 }}>
          <Typography color="text.secondary">
            Created By
          </Typography>

          <Typography mt={1} fontWeight={500}>
            {ticket.createdBy?.name || "-"}
          </Typography>
        </Grid>

      </Grid>
    </Paper>
  );
}
