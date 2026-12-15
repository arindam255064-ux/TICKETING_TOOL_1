import {
  Paper,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Chip,
  Avatar,
  Box,
  Typography,
  IconButton,
  Tooltip,
} from "@mui/material";

import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";


function priorityColor(priority) {

  switch (priority) {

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
      return "default";

  }

}


export default function TicketTable({

  tickets,

  loading,

  onView,

  onEdit,

  onClose,

}) {

  return (

    <TableContainer

      component={Paper}

      elevation={0}

      sx={{

        borderRadius: 4,

        border: "1px solid #E5E7EB",

      }}

    >

      <Table stickyHeader>


        {/* ==================================================
            HEADER
        ================================================== */}

        <TableHead>

          <TableRow>

            <TableCell>
              Ticket No.
            </TableCell>

            <TableCell>
              Title
            </TableCell>

            <TableCell>
              Priority
            </TableCell>

            <TableCell>
              Status
            </TableCell>

            <TableCell>
              Team
            </TableCell>

            <TableCell>
              Assigned To
            </TableCell>

            <TableCell>
              Created
            </TableCell>

            <TableCell align="center">
              Actions
            </TableCell>

          </TableRow>

        </TableHead>


        {/* ==================================================
            BODY
        ================================================== */}

        <TableBody>

          {loading ? (

            <TableRow>

              <TableCell colSpan={8}>

                <Box
                  sx={{
                    py: 8,
                    textAlign: "center",
                  }}
                >

                  <Typography color="text.secondary">
                    Loading tickets...
                  </Typography>

                </Box>

              </TableCell>

            </TableRow>

          ) : tickets.length === 0 ? (

            <TableRow>

              <TableCell colSpan={8}>

                <Box

                  sx={{

                    py: 8,

                    textAlign: "center",

                  }}

                >

                  <Typography color="text.secondary">

                    No Tickets Found

                  </Typography>

                </Box>

              </TableCell>

            </TableRow>

          ) : (

            tickets.map((ticket) => (

              <TableRow

                key={ticket.id}

                hover

              >


                {/* Ticket Number */}

                <TableCell>

                  {ticket.ticketNumber}

                </TableCell>


                {/* Title */}

                <TableCell>

                  <Typography fontWeight={600}>

                    {ticket.title}

                  </Typography>

                </TableCell>


                {/* Priority */}

                <TableCell>

                  <Chip

                    label={ticket.priority}

                    color={priorityColor(
                      ticket.priority
                    )}

                    size="small"

                  />

                </TableCell>


                {/* Status */}

                <TableCell>

                  <Chip

                    label={ticket.status}

                    color={statusColor(
                      ticket.status
                    )}

                    size="small"

                  />

                </TableCell>


                {/* Team */}

                <TableCell>

                  {ticket.assignedTeam?.name || "-"}

                </TableCell>


                {/* Assigned User */}

                <TableCell>

                  {ticket.assignedUser ? (

                    <Box

                      display="flex"

                      alignItems="center"

                      gap={1}

                    >

                      <Avatar

                        sx={{

                          width: 36,

                          height: 36,

                          bgcolor: "#005BAC",

                        }}

                      >

                        {ticket.assignedUser.name
                          ?.charAt(0)
                          ?.toUpperCase()}

                      </Avatar>


                      {ticket.assignedUser.name}

                    </Box>

                  ) : (

                    "-"

                  )}

                </TableCell>


                {/* Created */}

                <TableCell>

                  {ticket.createdAt

                    ? new Date(
                        ticket.createdAt
                      ).toLocaleDateString()

                    : "-"

                  }

                </TableCell>


                {/* ==================================================
                    ACTIONS
                ================================================== */}

                <TableCell align="center">


                  {/* VIEW */}

                  <Tooltip title="View">

                    <IconButton

                      color="primary"

                      onClick={() => {

                        if (onView) {

                          onView(ticket);

                        }

                      }}

                    >

                      <VisibilityRoundedIcon />

                    </IconButton>

                  </Tooltip>


                  {/* EDIT */}

                  <Tooltip title="Edit">

                    <IconButton

                      color="warning"

                      onClick={() => {

                        if (onEdit) {

                          onEdit(ticket);

                        }

                      }}

                    >

                      <EditRoundedIcon />

                    </IconButton>

                  </Tooltip>


                  {/* CLOSE */}

                  <Tooltip title="Close">

                    <IconButton

                      color="error"

                      onClick={() => {

                        if (onClose) {

                          onClose(ticket);

                        }

                      }}

                    >

                      <CloseRoundedIcon />

                    </IconButton>

                  </Tooltip>


                </TableCell>


              </TableRow>

            ))

          )}

        </TableBody>

      </Table>

    </TableContainer>

  );

}