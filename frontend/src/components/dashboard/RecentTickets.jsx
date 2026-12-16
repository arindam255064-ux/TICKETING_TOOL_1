import {
  Paper,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Chip,
  Button,
  Box,
  Stack,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { useNavigate } from "react-router-dom";

function statusColor(status) {
  switch (status) {
    case "OPEN": return "warning";
    case "IN_PROGRESS": return "info";
    case "RESOLVED": return "success";
    case "CLOSED": return "default";
    default: return "primary";
  }
}

function priorityColor(priority) {
  switch (priority) {
    case "LOW": return "success";
    case "MEDIUM": return "warning";
    case "HIGH":
    case "CRITICAL": return "error";
    default: return "default";
  }
}

function TicketTable({ tickets }) {
  const navigate = useNavigate();

  if (!tickets.length) {
    return (
      <Box sx={{ py: 4, textAlign: "center", color: "text.secondary", fontSize: 13 }}>
        No recent tickets found.
      </Box>
    );
  }

  return (
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell><b>Ticket</b></TableCell>
          <TableCell><b>Title</b></TableCell>
          <TableCell><b>Status</b></TableCell>
          <TableCell><b>Priority</b></TableCell>
          <TableCell><b>Created</b></TableCell>
          <TableCell align="center"><b>Action</b></TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {tickets.map((ticket) => (
          <TableRow key={ticket.id} hover>
            <TableCell>{ticket.ticketNumber}</TableCell>
            <TableCell>{ticket.title}</TableCell>
            <TableCell><Chip size="small" color={statusColor(ticket.status)} label={ticket.status} /></TableCell>
            <TableCell><Chip size="small" color={priorityColor(ticket.priority)} label={ticket.priority} /></TableCell>
            <TableCell>{new Date(ticket.createdAt).toLocaleDateString()}</TableCell>
            <TableCell align="center">
              <Button size="small" variant="outlined" startIcon={<VisibilityIcon />} onClick={() => navigate(`/tickets/${ticket.id}`)}>
                View
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default function RecentTickets({ tickets = [], teamTickets = [], myTickets = [] }) {
  const isSplitView = teamTickets.length > 0 || myTickets.length > 0;

  if (isSplitView) {
    return (
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", xl: "minmax(0, 1.6fr) minmax(0, 1fr)" }, gap: 2.5 }}>
        <Paper sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 3, minWidth: 0 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
            <Typography variant="h6" fontWeight={700}>Team Tickets</Typography>
            <Chip size="small" color="primary" label={teamTickets.length} />
          </Stack>
          <Typography variant="body2" color="text.secondary" mb={2}>Recent tickets assigned to your team</Typography>
          <TicketTable tickets={teamTickets} />
        </Paper>

        <Paper sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 3, minWidth: 0 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
            <Typography variant="h6" fontWeight={700}>My Tickets</Typography>
            <Chip size="small" color="success" label={myTickets.length} />
          </Stack>
          <Typography variant="body2" color="text.secondary" mb={2}>Tickets you have personally raised</Typography>
          <TicketTable tickets={myTickets} />
        </Paper>
      </Box>
    );
  }

  return (
    <Paper sx={{ p: 3, borderRadius: 3 }}>
      <Typography variant="h6" fontWeight={700} mb={2}>Recent Tickets</Typography>
      <TicketTable tickets={tickets} />
    </Paper>
  );
}
