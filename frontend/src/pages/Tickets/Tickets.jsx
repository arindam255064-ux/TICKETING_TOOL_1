
import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Stack,
  Chip,
  Button,
  alpha,
  useTheme,
} from "@mui/material";
import {
  ConfirmationNumberRounded,
  RefreshRounded,
  AddRounded,
} from "@mui/icons-material";
import toast from "react-hot-toast";

import { getTickets } from "../../api/ticket.api";

import TicketHeader from "../../components/tickets/TicketHeader";
import TicketStats from "../../components/tickets/TicketStats";
import TicketToolbar from "../../components/tickets/TicketToolbar";
import TicketTable from "../../components/tickets/TicketTable";

import TicketDialog from "./TicketDialog";
import TicketDetails from "./TicketDetails";

export default function Tickets() {
  const theme = useTheme();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("create") === "true") {
      setDialogOpen(true);
      window.history.replaceState({}, "", "/tickets");
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, []);

  async function loadTickets() {
    try {
      setLoading(true);
      const data = await getTickets();
      setTickets(data);
    } catch (err) {
      console.error(err);
      toast.error("Unable to load tickets");
    } finally {
      setLoading(false);
    }
  }

  function handleView(ticket) {
    setSelectedTicket(ticket);
    setShowDetails(true);
  }

  function handleBack() {
    setShowDetails(false);
    setSelectedTicket(null);
    loadTickets();
  }

  function handleEdit(ticket) {
    setSelectedTicket(ticket);
    setShowDetails(true);
  }

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const searchText = search.toLowerCase();

      const matchSearch =
        ticket.title?.toLowerCase().includes(searchText) ||
        ticket.ticketNumber?.toLowerCase().includes(searchText);

      const matchStatus = !status || ticket.status === status;
      const matchPriority = !priority || ticket.priority === priority;

      return matchSearch && matchStatus && matchPriority;
    });
  }, [tickets, search, status, priority]);

  const hasFilters = Boolean(search || status || priority);

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100%",
        pb: 3,
      }}
    >
      {showDetails && selectedTicket ? (
        <TicketDetails
          ticketId={selectedTicket.id}
          onBack={handleBack}
          onEdit={(ticket) => setSelectedTicket(ticket)}
        />
      ) : (
        <Stack spacing={2}>
          {/* Compact page heading */}
          <Paper
            elevation={0}
            sx={{
              position: "relative",
              overflow: "hidden",
              borderRadius: 3,
              p: { xs: 2, sm: 2.5 },
              color: "#FFFFFF",
              background:
                "linear-gradient(115deg, #102B52 0%, #174A83 58%, #2563EB 100%)",
              boxShadow: "0 5px 18px rgba(20, 60, 110, 0.16)",
              "&::after": {
                content: '""',
                position: "absolute",
                width: 190,
                height: 190,
                borderRadius: "50%",
                right: -55,
                top: -100,
                background: "rgba(255,255,255,0.08)",
              },
              "&::before": {
                content: '""',
                position: "absolute",
                width: 130,
                height: 130,
                borderRadius: "50%",
                right: 85,
                bottom: -100,
                background: "rgba(255,255,255,0.06)",
              },
            }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              alignItems={{ xs: "flex-start", sm: "center" }}
              justifyContent="space-between"
              spacing={1.5}
              sx={{ position: "relative", zIndex: 1 }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: 2.5,
                    display: "grid",
                    placeItems: "center",
                    bgcolor: "rgba(255,255,255,0.14)",
                    border: "1px solid rgba(255,255,255,0.2)",
                  }}
                >
                  <ConfirmationNumberRounded sx={{ fontSize: 25 }} />
                </Box>

                <Box>
                  <Typography
                    variant="h5"
                    sx={{ fontWeight: 800, letterSpacing: "-0.5px" }}
                  >
                    Ticket Management
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: "rgba(255,255,255,0.78)", mt: 0.25 }}
                  >
                    Monitor, manage and resolve support requests.
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={1} alignItems="center">
                <Chip
                  size="small"
                  label={`${tickets.length} Total Tickets`}
                  sx={{
                    color: "#FFFFFF",
                    bgcolor: "rgba(255,255,255,0.14)",
                    border: "1px solid rgba(255,255,255,0.2)",
                    fontWeight: 700,
                  }}
                />
                <Button
                  onClick={() => setDialogOpen(true)}
                  startIcon={<AddRounded />}
                  variant="contained"
                  sx={{
                    bgcolor: "#FFFFFF",
                    color: "#174A83",
                    fontWeight: 800,
                    textTransform: "none",
                    borderRadius: 2,
                    px: 2,
                    boxShadow: "none",
                    "&:hover": {
                      bgcolor: "#EAF2FF",
                      boxShadow: "none",
                    },
                  }}
                >
                  Create Ticket
                </Button>
              </Stack>
            </Stack>
          </Paper>

          {/* Keep existing header functionality without duplicating its UI */}
          <Box sx={{ display: "none" }}>
            <TicketHeader onCreate={() => setDialogOpen(true)} />
          </Box>

          {/* Statistics */}
          <Box
            sx={{
              "& > *": { minWidth: 0 },
              "& .MuiPaper-root": {
                borderRadius: 2.5,
              },
            }}
          >
            <TicketStats tickets={tickets} />
          </Box>

          {/* Filter toolbar */}
          <Paper
            elevation={0}
            sx={{
              p: { xs: 1.5, sm: 2 },
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
              boxShadow: "0 2px 8px rgba(15, 23, 42, 0.025)",
              "& .MuiInputBase-root": {
                borderRadius: 2,
              },
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              spacing={1}
              sx={{ mb: 1.5 }}
            >
              <Box>
                <Typography variant="subtitle1" fontWeight={800}>
                  Ticket Directory
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Search and filter your support requests
                </Typography>
              </Box>

              <Stack direction="row" spacing={1} alignItems="center">
                {hasFilters && (
                  <Chip
                    size="small"
                    label="Filters active"
                    color="primary"
                    variant="outlined"
                  />
                )}
                <Button
                  size="small"
                  onClick={loadTickets}
                  disabled={loading}
                  startIcon={<RefreshRounded />}
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    borderRadius: 2,
                  }}
                >
                  Refresh
                </Button>
              </Stack>
            </Stack>

            <TicketToolbar
              search={search}
              onSearch={setSearch}
              status={status}
              onStatusChange={setStatus}
              priority={priority}
              onPriorityChange={setPriority}
              onRefresh={loadTickets}
            />
          </Paper>

          {/* Ticket table */}
          <Paper
            elevation={0}
            sx={{
              overflow: "hidden",
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
              boxShadow: "0 3px 12px rgba(15, 23, 42, 0.035)",
              "& .MuiTableHead-root .MuiTableCell-root": {
                bgcolor: alpha(theme.palette.primary.main, 0.045),
                color: "text.secondary",
                fontWeight: 800,
                fontSize: "0.76rem",
                letterSpacing: "0.35px",
                textTransform: "uppercase",
              },
              "& .MuiTableBody-root .MuiTableRow-root:hover": {
                bgcolor: alpha(theme.palette.primary.main, 0.025),
              },
            }}
          >
            <TicketTable
              tickets={filteredTickets}
              loading={loading}
              onView={handleView}
              onEdit={handleEdit}
              onClose={(ticket) => {
                console.log("Close ticket:", ticket);
              }}
            />
          </Paper>
        </Stack>
      )}

      {/* Create ticket dialog */}
      <TicketDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        editMode={false}
        ticket={null}
        onSave={async () => {
          await loadTickets();
          setDialogOpen(false);
        }}
      />
    </Box>
  );
}
