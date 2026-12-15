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
} from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";

import { useNavigate } from "react-router-dom";

function statusColor(status) {
  switch (status) {
    case "OPEN":
      return "warning";

    case "IN_PROGRESS":
      return "info";

    case "RESOLVED":
      return "success";

    case "CLOSED":
      return "default";

    default:
      return "primary";
  }
}

function priorityColor(priority) {
  switch (priority) {
    case "LOW":
      return "success";

    case "MEDIUM":
      return "warning";

    case "HIGH":
      return "error";

    case "CRITICAL":
      return "error";

    default:
      return "default";
  }
}

export default function RecentTickets({
  tickets = [],
}) {
  const navigate = useNavigate();

  return (
    <Paper
      sx={{
        p: 3,
        borderRadius: 4,
      }}
    >
      <Typography
        variant="h6"
        fontWeight={700}
        mb={3}
      >
        Recent Tickets
      </Typography>

      {tickets.length === 0 ? (
        <Box
          sx={{
            py: 8,
            textAlign: "center",
            color: "text.secondary",
          }}
        >
          No recent tickets found.
        </Box>
      ) : (
        <Table>

          <TableHead>

            <TableRow>

              <TableCell>
                <b>Ticket</b>
              </TableCell>

              <TableCell>
                <b>Title</b>
              </TableCell>

              <TableCell>
                <b>Status</b>
              </TableCell>

              <TableCell>
                <b>Priority</b>
              </TableCell>

              <TableCell>
                <b>Created</b>
              </TableCell>

              <TableCell align="center">
                <b>Action</b>
              </TableCell>

            </TableRow>

          </TableHead>

          <TableBody>

            {tickets.map((ticket) => (

              <TableRow
                key={ticket.id}
                hover
              >

                <TableCell>
                  {ticket.ticketNumber}
                </TableCell>

                <TableCell>
                  {ticket.title}
                </TableCell>

                <TableCell>
                  <Chip
                    size="small"
                    color={statusColor(ticket.status)}
                    label={ticket.status}
                  />
                </TableCell>

                <TableCell>
                  <Chip
                    size="small"
                    color={priorityColor(ticket.priority)}
                    label={ticket.priority}
                  />
                </TableCell>

                <TableCell>
                  {new Date(
                    ticket.createdAt
                  ).toLocaleDateString()}
                </TableCell>

                <TableCell align="center">

                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<VisibilityIcon />}
                    onClick={() =>
                      navigate(
                        `/tickets/${ticket.id}`
                      )
                    }
                  >
                    View
                  </Button>

                </TableCell>

              </TableRow>

            ))}

          </TableBody>

        </Table>
      )}

    </Paper>
  );
}