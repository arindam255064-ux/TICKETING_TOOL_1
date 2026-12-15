
import { useEffect, useState } from "react";

import {
  Box,
  Grid,
  Typography,
  Stack,
  CircularProgress,
  Paper,
} from "@mui/material";

import { useParams } from "react-router-dom";
import toast from "react-hot-toast";

import {
  getTicket,
  addComment,
  getTicketActivity,
} from "../../api/ticket.api";

import TicketAttachment from "../../components/tickets/TicketAttachment";
import TicketActionBar from "../../components/tickets/TicketActionBar";
import TicketInfoCard from "../../components/tickets/TicketInfoCard";
import TicketSLACard from "../../components/tickets/TicketSLACard";
import TicketDescriptionCard from "../../components/tickets/TicketDescriptionCard";
import TicketComments from "../../components/tickets/TicketComments";
import TicketTimeline from "../../components/tickets/TicketTimeline";
import AssignTicketDialog from "../../components/tickets/AssignTicketDialog";

export default function TicketDetails({ ticketId, onBack }) {
  const { id: routeId } = useParams();

  const id = ticketId || routeId;

  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [activities, setActivities] = useState([]);

  const [openAssign, setOpenAssign] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load ticket whenever its ID changes
  useEffect(() => {
    if (!id) {
      console.error("TicketDetails: Ticket ID is missing");

      toast.error("Unable to load ticket");
      setLoading(false);

      return;
    }

    loadTicket();
  }, [id]);

  // Load ticket and activity
  async function loadTicket() {
    try {
      setLoading(true);

      const [ticketData, activityData] = await Promise.all([
        getTicket(id),
        getTicketActivity(id),
      ]);

      setTicket(ticketData);
      setComments(ticketData.comments || []);
      setActivities(activityData || []);

    } catch (err) {
      console.error(err);

      toast.error(
        err.response?.data?.message ||
        "Unable to load ticket"
      );

    } finally {
      setLoading(false);
    }
  }

  // Add comment
  async function handleComment(comment, internal = false) {
    try {
      await addComment(id, {
        comment,
        internal,
      });

      await loadTicket();

      toast.success(
        internal
          ? "Internal comment added"
          : "Comment added"
      );

    } catch (err) {
      console.error(err);

      toast.error(
        err.response?.data?.message ||
        "Unable to add comment"
      );
    }
  }

  // Loading state
  if (loading) {
    return (
      <Box
        sx={{
          minHeight: 280,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 1.5,
        }}
      >
        <CircularProgress size={30} thickness={4} />

        <Typography
          variant="body2"
          color="text.secondary"
          fontWeight={500}
        >
          Loading ticket details...
        </Typography>
      </Box>
    );
  }

  // Ticket not found
  if (!ticket) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 4,
          textAlign: "center",
          borderRadius: 3,
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <Typography variant="h6" fontWeight={800}>
          Ticket not found
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 0.5 }}
        >
          The requested ticket could not be loaded.
        </Typography>
      </Paper>
    );
  }

  return (
    <Box
      sx={{
        width: "100%",
        pb: 3,
      }}
    >
      <Stack spacing={2}>

        {/* SINGLE TICKET HEADER */}
        <TicketActionBar
          ticket={ticket}
          onBack={onBack}
          onAssign={() => setOpenAssign(true)}
          onRefresh={loadTicket}
        />

        {/* OVERVIEW HEADING */}
        <Box sx={{ px: 0.25 }}>
          <Typography
            variant="subtitle1"
            fontWeight={800}
            sx={{ color: "text.primary" }}
          >
            Overview
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
          >
            Ticket information and service-level performance
          </Typography>
        </Box>

        {/* TICKET INFORMATION AND SLA */}
        <Grid container spacing={2} alignItems="stretch">

          <Grid size={{ xs: 12, md: 6 }}>
            <TicketInfoCard ticket={ticket} />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <TicketSLACard ticket={ticket} />
          </Grid>

        </Grid>

        {/* DESCRIPTION */}
        <Box>
          <TicketDescriptionCard ticket={ticket} />
        </Box>

        {/* COMMENTS */}
        <Box>
          <TicketComments
            comments={comments}
            onAddComment={handleComment}
          />
        </Box>

        {/* ACTIVITY TIMELINE */}
        <Box>
          <TicketTimeline
            activities={activities}
          />
        </Box>

        {/* ATTACHMENTS */}
        <Box>
          <TicketAttachment
            ticketId={ticket.id}
          />
        </Box>

      </Stack>

      {/* ASSIGN TICKET DIALOG */}
      <AssignTicketDialog
        open={openAssign}
        ticketId={ticket.id}
        onClose={() => setOpenAssign(false)}
        onAssigned={loadTicket}
      />

    </Box>
  );
}
