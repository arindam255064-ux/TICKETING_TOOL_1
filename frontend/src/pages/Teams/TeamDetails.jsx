
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Box,
  Paper,
  Typography,
  Button,
  Chip,
  Divider,
  CircularProgress,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Avatar,
  Stack,
  IconButton,
  Tooltip,
  Card,
  CardContent,
  Alert,
} from "@mui/material";

import {
  ArrowBackRounded,
  EditRounded,
  GroupsRounded,
  ConfirmationNumberRounded,
  BusinessRounded,
  PersonAddAltRounded,
  DeleteOutlineRounded,
  CloseRounded,
  CheckCircleRounded,
  CalendarMonthRounded,
} from "@mui/icons-material";

import toast from "react-hot-toast";

import {
  getTeam,
  updateTeam,
  getAvailableUsers,
  addTeamMember,
  removeTeamMember,
} from "../../api/team.api";

export default function TeamDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);

  const [memberDialog, setMemberDialog] = useState(false);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");

  const [memberLoading, setMemberLoading] = useState(false);
  const [addingMember, setAddingMember] = useState(false);
  const [removingMember, setRemovingMember] = useState(false);

  useEffect(() => {
    loadTeam();
  }, [id]);

  async function loadTeam() {
    try {
      setLoading(true);

      const data = await getTeam(id);
      setTeam(data);
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message || "Unable to load team"
      );
      setTeam(null);
    } finally {
      setLoading(false);
    }
  }

  async function openMemberDialog() {
    try {
      setMemberLoading(true);
      setSelectedUser("");

      const users = await getAvailableUsers(id);

      setAvailableUsers(Array.isArray(users) ? users : []);
      setMemberDialog(true);
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message ||
          "Unable to load available users"
      );
    } finally {
      setMemberLoading(false);
    }
  }

  function closeMemberDialog() {
    if (addingMember) return;

    setMemberDialog(false);
    setSelectedUser("");
  }

  async function handleAddMember() {
    if (!selectedUser) {
      toast.error("Please select a user");
      return;
    }

    try {
      setAddingMember(true);

      await addTeamMember(id, selectedUser);

      toast.success("User added to team successfully");

      setMemberDialog(false);
      setSelectedUser("");
      setAvailableUsers([]);

      await loadTeam();
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message ||
          "Unable to add user to team"
      );
    } finally {
      setAddingMember(false);
    }
  }

  async function handleRemoveMember(user) {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${user.name} from this team?`
    );

    if (!confirmed) return;

    try {
      setRemovingMember(true);

      await removeTeamMember(id, user.id);

      toast.success("User removed from team");
      await loadTeam();
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message ||
          "Unable to remove user from team"
      );
    } finally {
      setRemovingMember(false);
    }
  }

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: 400,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!team) {
    return (
      <Box sx={{ p: 3 }}>
        <Button
          startIcon={<ArrowBackRounded />}
          onClick={() => navigate("/teams")}
        >
          Back to Teams
        </Button>

        <Alert severity="error" sx={{ mt: 3 }}>
          Team not found or unable to load team details.
        </Alert>
      </Box>
    );
  }

  const users = team.users || [];
  const tickets = team.tickets || [];

  const memberCount = team._count?.users ?? users.length;
  const ticketCount = team._count?.tickets ?? tickets.length;

  const getInitial = (name) =>
    name?.trim()?.charAt(0)?.toUpperCase() || "?";

  const getAvatarColor = (name) => {
    const colors = [
      { bg: "#EAF2FF", color: "#2563EB" },
      { bg: "#E8F7F0", color: "#15966A" },
      { bg: "#F3EAFE", color: "#8B5CF6" },
      { bg: "#FFF3E8", color: "#EA7A24" },
    ];

    return colors[(name?.charCodeAt(0) || 0) % colors.length];
  };

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString() : "—";

  const statusColor = (status) => {
    switch (status) {
      case "RESOLVED":
      case "CLOSED":
      case "ACTIVE":
        return "success";
      case "IN_PROGRESS":
      case "ASSIGNED":
        return "info";
      case "ON_HOLD":
        return "warning";
      case "CANCELLED":
      case "INACTIVE":
        return "default";
      default:
        return "default";
    }
  };

  const priorityColor = (priority) => {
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
  };

  const summaryCardSx = {
    height: "100%",
    border: "1px solid #E8EDF4",
    borderRadius: 3,
    bgcolor: "#FFFFFF",
    boxShadow: "none",
  };

  const sectionSx = {
    border: "1px solid #E8EDF4",
    borderRadius: 3,
    bgcolor: "#FFFFFF",
    boxShadow: "none",
    overflow: "hidden",
  };

  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        minHeight: "100%",
        bgcolor: "#F8FAFC",
      }}
    >
      {/* PAGE HEADER */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          flexWrap: "wrap",
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Button
            startIcon={<ArrowBackRounded />}
            onClick={() => navigate("/teams")}
            sx={{
              mb: 1.5,
              color: "#64748B",
              fontWeight: 700,
              textTransform: "none",
              "&:hover": { bgcolor: "#EFF6FF" },
            }}
          >
            Back to Teams
          </Button>

          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar
              sx={{
                width: 48,
                height: 48,
                bgcolor: "#EAF2FF",
                color: "#005BAC",
                borderRadius: 2.5,
              }}
            >
              <GroupsRounded />
            </Avatar>

            <Box>
              <Typography
                variant="h4"
                fontWeight={800}
                color="#172B4D"
                sx={{ fontSize: { xs: 24, md: 30 } }}
              >
                {team.name}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Team details and member management
              </Typography>
            </Box>
          </Stack>
        </Box>

        <Button
          variant="contained"
          startIcon={<EditRounded />}
          onClick={() => navigate(`/teams/${id}/edit`)}
          sx={{
            borderRadius: 2.5,
            px: 2.5,
            py: 1.1,
            fontWeight: 700,
            textTransform: "none",
            bgcolor: "#005BAC",
            boxShadow: "none",
            "&:hover": {
              bgcolor: "#004A8C",
              boxShadow: "none",
            },
          }}
        >
          Edit Team
        </Button>
      </Box>

      {/* SUMMARY CARDS */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            lg: "repeat(3, 1fr)",
          },
          gap: 2,
          mb: 3,
        }}
      >
        <Card sx={summaryCardSx}>
          <CardContent sx={{ p: 2.5 }}>
            <Stack direction="row" justifyContent="space-between">
              <Box>
                <Typography color="text.secondary" variant="body2">
                  Team Members
                </Typography>

                <Typography
                  variant="h4"
                  fontWeight={800}
                  color="#172B4D"
                  sx={{ mt: 1 }}
                >
                  {memberCount}
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  Users assigned to this team
                </Typography>
              </Box>

              <Avatar
                sx={{
                  width: 46,
                  height: 46,
                  bgcolor: "#EAF2FF",
                  color: "#2563EB",
                  borderRadius: 2.5,
                }}
              >
                <GroupsRounded />
              </Avatar>
            </Stack>
          </CardContent>
        </Card>

        <Card sx={summaryCardSx}>
          <CardContent sx={{ p: 2.5 }}>
            <Stack direction="row" justifyContent="space-between">
              <Box>
                <Typography color="text.secondary" variant="body2">
                  Total Tickets
                </Typography>

                <Typography
                  variant="h4"
                  fontWeight={800}
                  color="#172B4D"
                  sx={{ mt: 1 }}
                >
                  {ticketCount}
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  Tickets associated with this team
                </Typography>
              </Box>

              <Avatar
                sx={{
                  width: 46,
                  height: 46,
                  bgcolor: "#FFF3E8",
                  color: "#EA7A24",
                  borderRadius: 2.5,
                }}
              >
                <ConfirmationNumberRounded />
              </Avatar>
            </Stack>
          </CardContent>
        </Card>

        <Card sx={summaryCardSx}>
          <CardContent sx={{ p: 2.5 }}>
            <Stack direction="row" justifyContent="space-between">
              <Box sx={{ minWidth: 0 }}>
                <Typography color="text.secondary" variant="body2">
                  Department
                </Typography>

                <Typography
                  variant="h6"
                  fontWeight={800}
                  color="#172B4D"
                  sx={{ mt: 1, overflowWrap: "anywhere" }}
                >
                  {team.department?.name || "No Department"}
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  Parent department
                </Typography>
              </Box>

              <Avatar
                sx={{
                  width: 46,
                  height: 46,
                  bgcolor: "#F3EAFE",
                  color: "#8B5CF6",
                  borderRadius: 2.5,
                }}
              >
                <BusinessRounded />
              </Avatar>
            </Stack>
          </CardContent>
        </Card>
      </Box>

      {/* TEAM INFORMATION */}
      <Paper sx={{ ...sectionSx, p: 2.5, mb: 3 }}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="h6" fontWeight={800} color="#172B4D">
            Team Information
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Basic information about this team.
          </Typography>
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "repeat(2, 1fr)",
            },
            gap: 3,
          }}
        >
          <Box>
            <Typography variant="caption" color="text.secondary">
              TEAM NAME
            </Typography>

            <Typography fontWeight={700} color="#172B4D" sx={{ mt: 0.5 }}>
              {team.name}
            </Typography>
          </Box>

          <Box>
            <Typography variant="caption" color="text.secondary">
              DEPARTMENT
            </Typography>

            <Typography fontWeight={700} color="#172B4D" sx={{ mt: 0.5 }}>
              {team.department?.name || "No Department"}
            </Typography>
          </Box>

          <Box sx={{ gridColumn: { md: "1 / -1" } }}>
            <Typography variant="caption" color="text.secondary">
              DESCRIPTION
            </Typography>

            <Typography color="#334155" sx={{ mt: 0.5 }}>
              {team.description || "No description provided."}
            </Typography>
          </Box>

          <Box>
            <Typography variant="caption" color="text.secondary">
              TEAM STATUS
            </Typography>

            <Box sx={{ mt: 1 }}>
              <Chip
                icon={
                  team.active ? (
                    <CheckCircleRounded />
                  ) : undefined
                }
                label={team.active ? "Active" : "Inactive"}
                color={team.active ? "success" : "default"}
                size="small"
                sx={{ fontWeight: 700, borderRadius: 2 }}
              />
            </Box>
          </Box>
        </Box>
      </Paper>

      {/* TEAM MEMBERS */}
      <Paper sx={{ ...sectionSx, mb: 3 }}>
        <Box
          sx={{
            p: 2.5,
            display: "flex",
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            flexDirection: { xs: "column", sm: "row" },
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="h6" fontWeight={800} color="#172B4D">
              Team Members
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Manage users assigned to this team.
            </Typography>
          </Box>

          <Button
            variant="contained"
            startIcon={<PersonAddAltRounded />}
            onClick={openMemberDialog}
            disabled={!team.active}
            sx={{
              borderRadius: 2.5,
              px: 2,
              fontWeight: 700,
              textTransform: "none",
              boxShadow: "none",
              "&:hover": { boxShadow: "none" },
            }}
          >
            Add Member
          </Button>
        </Box>

        <Divider />

        {users.length === 0 ? (
          <Box sx={{ py: 5, px: 2, textAlign: "center" }}>
            <Avatar
              sx={{
                width: 55,
                height: 55,
                mx: "auto",
                mb: 1.5,
                bgcolor: "#F1F5F9",
                color: "#64748B",
              }}
            >
              <GroupsRounded />
            </Avatar>

            <Typography fontWeight={700} color="#334155">
              No team members yet
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 0.5 }}
            >
              Add users to start building your team.
            </Typography>

            {team.active && (
              <Button
                variant="outlined"
                startIcon={<PersonAddAltRounded />}
                onClick={openMemberDialog}
                sx={{
                  mt: 2,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 700,
                }}
              >
                Add First Member
              </Button>
            )}
          </Box>
        ) : (
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#F8FAFC" }}>
                  <TableCell sx={{ fontWeight: 700 }}>Member</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {users.map((user) => {
                  const avatarColor = getAvatarColor(user.name);

                  return (
                    <TableRow
                      key={user.id}
                      hover
                      sx={{
                        "&:last-child td": { borderBottom: 0 },
                      }}
                    >
                      <TableCell sx={{ py: 1.8 }}>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Avatar
                            sx={{
                              width: 36,
                              height: 36,
                              bgcolor: avatarColor.bg,
                              color: avatarColor.color,
                              fontWeight: 800,
                              fontSize: 14,
                            }}
                          >
                            {getInitial(user.name)}
                          </Avatar>

                          <Typography fontWeight={700} color="#172B4D">
                            {user.name}
                          </Typography>
                        </Stack>
                      </TableCell>

                      <TableCell sx={{ color: "#64748B" }}>
                        {user.email}
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={user.role?.name || "—"}
                          size="small"
                          sx={{
                            bgcolor: "#F1F5F9",
                            color: "#334155",
                            fontWeight: 700,
                            borderRadius: 2,
                          }}
                        />
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={user.status || "ACTIVE"}
                          size="small"
                          color={statusColor(user.status || "ACTIVE")}
                          sx={{ fontWeight: 700, borderRadius: 2 }}
                        />
                      </TableCell>

                      <TableCell align="center">
                        <Tooltip title="Remove from team">
                          <span>
                            <IconButton
                              size="small"
                              disabled={removingMember}
                              onClick={() => handleRemoveMember(user)}
                              sx={{
                                color: "#DC2626",
                                bgcolor: "#FEF2F2",
                                borderRadius: 2,
                                "&:hover": { bgcolor: "#FEE2E2" },
                              }}
                            >
                              <DeleteOutlineRounded fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {users.length > 0 && (
          <Box
            sx={{
              px: 2.5,
              py: 1.8,
              bgcolor: "#FAFCFF",
              borderTop: "1px solid #E8EDF4",
            }}
          >
            <Typography variant="caption" color="text.secondary">
              {users.length} member{users.length !== 1 ? "s" : ""} in this team
            </Typography>
          </Box>
        )}
      </Paper>

      {/* RECENT TICKETS */}
      <Paper sx={sectionSx}>
        <Box sx={{ p: 2.5 }}>
          <Typography variant="h6" fontWeight={800} color="#172B4D">
            Recent Tickets
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Tickets associated with this team.
          </Typography>
        </Box>

        <Divider />

        {tickets.length === 0 ? (
          <Box sx={{ py: 5, px: 2, textAlign: "center" }}>
            <Avatar
              sx={{
                width: 55,
                height: 55,
                mx: "auto",
                mb: 1.5,
                bgcolor: "#FFF3E8",
                color: "#EA7A24",
              }}
            >
              <ConfirmationNumberRounded />
            </Avatar>

            <Typography fontWeight={700} color="#334155">
              No tickets found
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              There are currently no tickets assigned to this team.
            </Typography>
          </Box>
        ) : (
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#F8FAFC" }}>
                  <TableCell sx={{ fontWeight: 700 }}>Ticket</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Title</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Priority</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Created</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {tickets.map((ticket) => (
                  <TableRow
                    key={ticket.id}
                    hover
                    onClick={() => navigate(`/tickets/${ticket.id}`)}
                    sx={{
                      cursor: "pointer",
                      "&:last-child td": { borderBottom: 0 },
                    }}
                  >
                    <TableCell>
                      <Typography
                        fontWeight={800}
                        color="#005BAC"
                      >
                        {ticket.ticketNumber}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography fontWeight={600} color="#334155">
                        {ticket.title}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={ticket.priority || "—"}
                        size="small"
                        color={priorityColor(ticket.priority)}
                        sx={{ fontWeight: 700, borderRadius: 2 }}
                      />
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={ticket.status || "—"}
                        size="small"
                        color={statusColor(ticket.status)}
                        sx={{ fontWeight: 700, borderRadius: 2 }}
                      />
                    </TableCell>

                    <TableCell>
                      <Stack direction="row" spacing={0.8} alignItems="center">
                        <CalendarMonthRounded
                          sx={{ fontSize: 16, color: "#94A3B8" }}
                        />
                        <Typography variant="body2" color="#64748B">
                          {formatDate(ticket.createdAt)}
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {tickets.length > 0 && (
          <Box
            sx={{
              px: 2.5,
              py: 1.8,
              bgcolor: "#FAFCFF",
              borderTop: "1px solid #E8EDF4",
            }}
          >
            <Typography variant="caption" color="text.secondary">
              {tickets.length} ticket{tickets.length !== 1 ? "s" : ""} displayed
            </Typography>
          </Box>
        )}
      </Paper>

      {/* ADD MEMBER DIALOG */}
      <Dialog
        open={memberDialog}
        onClose={closeMemberDialog}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: 3,
            p: 0.5,
          },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="h6" fontWeight={800}>
                Add Team Member
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Select an available user to add to this team.
              </Typography>
            </Box>

            <IconButton
              onClick={closeMemberDialog}
              disabled={addingMember}
              size="small"
            >
              <CloseRounded />
            </IconButton>
          </Stack>
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ pt: 2.5 }}>
          {memberLoading ? (
            <Box
              sx={{
                py: 4,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <CircularProgress />
            </Box>
          ) : availableUsers.length === 0 ? (
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              No available users found. Users may already be assigned to teams.
            </Alert>
          ) : (
            <>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 2 }}
              >
                Only available users are listed below.
              </Typography>

              <FormControl fullWidth>
                <InputLabel>Select User</InputLabel>

                <Select
                  value={selectedUser}
                  label="Select User"
                  onChange={(event) => setSelectedUser(event.target.value)}
                  sx={{ borderRadius: 2 }}
                >
                  {availableUsers.map((user) => (
                    <MenuItem key={user.id} value={user.id}>
                      <Box>
                        <Typography fontWeight={700}>
                          {user.name}
                        </Typography>

                        <Typography variant="body2" color="text.secondary">
                          {user.email}
                          {" • "}
                          {user.role?.name || "USER"}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={closeMemberDialog}
            disabled={addingMember}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              color: "#64748B",
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleAddMember}
            disabled={
              addingMember ||
              memberLoading ||
              !selectedUser ||
              availableUsers.length === 0
            }
            startIcon={
              addingMember ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <PersonAddAltRounded />
              )
            }
            sx={{
              px: 2.5,
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 700,
              boxShadow: "none",
              "&:hover": { boxShadow: "none" },
            }}
          >
            {addingMember ? "Adding..." : "Add Member"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
