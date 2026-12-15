
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  IconButton,
  Tooltip,
  Chip,
  CircularProgress,
  Grid,
  MenuItem,
  Avatar,
  InputAdornment,
  Divider,
} from "@mui/material";

import {
  AddRounded,
  SearchRounded,
  RefreshRounded,
  EditRounded,
  DeleteOutlineRounded,
  GroupsRounded,
  BusinessRounded,
  ConfirmationNumberRounded,
  CloseRounded,
  CheckCircleRounded,
} from "@mui/icons-material";

import toast from "react-hot-toast";

import DashboardHeader from "../../components/dashboard/DashboardHeader";

import {
  getTeams,
  createTeam,
  updateTeam,
  activateTeam,
  deactivateTeam,
} from "../../api/team.api";

import { getDepartments } from "../../api/department.api";
import ConfirmDialog from "../../components/common/ConfirmDialog";

const cardSx = {
  p: 3,
  height: "100%",
  borderRadius: 4,
  border: "1px solid #E5E7EB",
  boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)",
};

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 2.5,
    bgcolor: "#FFFFFF",
  },
};

export default function Teams() {
  const navigate = useNavigate();

  const [teams, setTeams] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editMode, setEditMode] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deleteTeam, setDeleteTeam] = useState(null);

  const [activatingTeamId, setActivatingTeamId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    departmentId: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);

      const [teamsData, departmentsData] = await Promise.all([
        getTeams(),
        getDepartments(),
      ]);

      setTeams(Array.isArray(teamsData) ? teamsData : []);
      setDepartments(
        Array.isArray(departmentsData) ? departmentsData : []
      );
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message || "Unable to load teams"
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setForm({
      name: "",
      description: "",
      departmentId: "",
    });
  }

  function handleCreate() {
    setEditMode(false);
    setSelectedTeam(null);
    resetForm();
    setDialogOpen(true);
  }

  function handleEdit(team) {
    setEditMode(true);
    setSelectedTeam(team);

    setForm({
      name: team.name || "",
      description: team.description || "",
      departmentId: team.departmentId || team.department?.id || "",
    });

    setDialogOpen(true);
  }

  function handleCloseDialog() {
    if (saving) return;

    setDialogOpen(false);
    setSelectedTeam(null);
    resetForm();
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit() {
    if (!form.name.trim()) {
      toast.error("Team name is required");
      return;
    }

    if (!form.departmentId) {
      toast.error("Please select a department");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        departmentId: form.departmentId,
      };

      if (editMode) {
        await updateTeam(selectedTeam.id, payload);
        toast.success("Team updated successfully");
      } else {
        await createTeam(payload);
        toast.success("Team created successfully");
      }

      setDialogOpen(false);
      setSelectedTeam(null);
      resetForm();

      await loadData();
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message || "Unable to save team"
      );
    } finally {
      setSaving(false);
    }
  }

  function handleDelete(team) {
    setDeleteTeam(team);
    setDeleteDialog(true);
  }

  async function handleActivate(team) {
    try {
      setActivatingTeamId(team.id);

      await activateTeam(team.id);

      toast.success("Team activated successfully");
      await loadData();
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message || "Unable to activate team"
      );
    } finally {
      setActivatingTeamId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTeam) return;

    try {
      await deactivateTeam(deleteTeam.id);

      toast.success("Team deactivated successfully");
      await loadData();
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message || "Unable to deactivate team"
      );
    } finally {
      setDeleteDialog(false);
      setDeleteTeam(null);
    }
  }

  const filteredTeams = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return teams.filter((team) => {
      const matchesSearch =
        !keyword ||
        team.name?.toLowerCase().includes(keyword) ||
        team.description?.toLowerCase().includes(keyword) ||
        team.department?.name?.toLowerCase().includes(keyword) ||
        team.departmentName?.toLowerCase().includes(keyword);

      const teamDepartmentId =
        team.departmentId || team.department?.id || "";

      const matchesDepartment =
        !departmentFilter ||
        String(teamDepartmentId) === String(departmentFilter);

      return matchesSearch && matchesDepartment;
    });
  }, [teams, search, departmentFilter]);

  const totalUsers = teams.reduce(
    (sum, team) =>
      sum + Number(team._count?.users ?? team.userCount ?? 0),
    0
  );

  const totalTickets = teams.reduce(
    (sum, team) =>
      sum + Number(team._count?.tickets ?? team.ticketCount ?? 0),
    0
  );

  const activeTeams = teams.filter((team) => team.active).length;

  return (
    <Box sx={{ pb: 4 }}>
      <DashboardHeader
        title="Teams"
        subtitle="Manage support teams, team members and departments"
        buttonText="Create Team"
        onButtonClick={handleCreate}
      />

      {/* Summary Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Paper elevation={0} sx={cardSx}>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography color="text.secondary" fontSize={13} fontWeight={600}>
                  TOTAL TEAMS
                </Typography>
                <Typography fontSize={34} fontWeight={800} sx={{ mt: 1, color: "#1D4ED8" }}>
                  {teams.length}
                </Typography>
              </Box>
              <Avatar sx={{ width: 52, height: 52, bgcolor: "#EFF6FF", color: "#2563EB" }}>
                <GroupsRounded />
              </Avatar>
            </Box>
            <Typography color="text.secondary" fontSize={12} sx={{ mt: 2 }}>
              All registered teams
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Paper elevation={0} sx={cardSx}>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography color="text.secondary" fontSize={13} fontWeight={600}>
                  ACTIVE TEAMS
                </Typography>
                <Typography fontSize={34} fontWeight={800} sx={{ mt: 1, color: "#15803D" }}>
                  {activeTeams}
                </Typography>
              </Box>
              <Avatar sx={{ width: 52, height: 52, bgcolor: "#F0FDF4", color: "#16A34A" }}>
                <CheckCircleRounded />
              </Avatar>
            </Box>
            <Typography color="text.secondary" fontSize={12} sx={{ mt: 2 }}>
              Currently active teams
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Paper elevation={0} sx={cardSx}>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography color="text.secondary" fontSize={13} fontWeight={600}>
                  TEAM MEMBERS
                </Typography>
                <Typography fontSize={34} fontWeight={800} sx={{ mt: 1, color: "#7C3AED" }}>
                  {totalUsers}
                </Typography>
              </Box>
              <Avatar sx={{ width: 52, height: 52, bgcolor: "#F5F3FF", color: "#7C3AED" }}>
                <GroupsRounded />
              </Avatar>
            </Box>
            <Typography color="text.secondary" fontSize={12} sx={{ mt: 2 }}>
              Members across all teams
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Paper elevation={0} sx={cardSx}>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography color="text.secondary" fontSize={13} fontWeight={600}>
                  TOTAL TICKETS
                </Typography>
                <Typography fontSize={34} fontWeight={800} sx={{ mt: 1, color: "#EA580C" }}>
                  {totalTickets}
                </Typography>
              </Box>
              <Avatar sx={{ width: 52, height: 52, bgcolor: "#FFF7ED", color: "#EA580C" }}>
                <ConfirmationNumberRounded />
              </Avatar>
            </Box>
            <Typography color="text.secondary" fontSize={12} sx={{ mt: 2 }}>
              Tickets associated with teams
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Search and Filters */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          borderRadius: 4,
          border: "1px solid #E5E7EB",
        }}
      >
        <Box
          display="flex"
          alignItems={{ xs: "stretch", md: "center" }}
          gap={2}
          flexDirection={{ xs: "column", md: "row" }}
        >
          <TextField
            size="small"
            fullWidth
            placeholder="Search by team, description or department..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            sx={{ ...inputSx, flex: 1 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded sx={{ color: "#94A3B8" }} />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            select
            size="small"
            label="Department"
            value={departmentFilter}
            onChange={(event) => setDepartmentFilter(event.target.value)}
            sx={{ ...inputSx, minWidth: { xs: "100%", md: 220 } }}
          >
            <MenuItem value="">All Departments</MenuItem>
            {departments.map((department) => (
              <MenuItem key={department.id} value={department.id}>
                {department.name}
              </MenuItem>
            ))}
          </TextField>

          <Button
            variant="outlined"
            startIcon={<RefreshRounded />}
            onClick={loadData}
            disabled={loading}
            sx={{
              minHeight: 40,
              borderRadius: 2.5,
              textTransform: "none",
              fontWeight: 700,
              px: 2.5,
            }}
          >
            Refresh
          </Button>
        </Box>

        <Box display="flex" justifyContent="space-between" alignItems="center" mt={2}>
          <Typography fontSize={13} color="text.secondary">
            Showing <b>{filteredTeams.length}</b> of <b>{teams.length}</b> teams
          </Typography>

          {(search || departmentFilter) && (
            <Button
              size="small"
              onClick={() => {
                setSearch("");
                setDepartmentFilter("");
              }}
              sx={{ textTransform: "none" }}
            >
              Clear filters
            </Button>
          )}
        </Box>
      </Paper>

      {/* Teams Table */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          borderRadius: 4,
          border: "1px solid #E5E7EB",
          overflowX: "auto",
        }}
      >
        <Box sx={{ px: 3, py: 2.5 }}>
          <Typography fontSize={17} fontWeight={800}>
            Team Directory
          </Typography>
          <Typography fontSize={13} color="text.secondary" sx={{ mt: 0.5 }}>
            View and manage your support teams
          </Typography>
        </Box>

        <Divider />

        <Table stickyHeader sx={{ minWidth: 900 }}>
          <TableHead>
            <TableRow>
              {["TEAM", "DEPARTMENT", "DESCRIPTION", "MEMBERS", "TICKETS", "STATUS", "ACTIONS"].map(
                (heading, index) => (
                  <TableCell
                    key={heading}
                    align={index >= 3 ? "center" : "left"}
                    sx={{
                      bgcolor: "#F8FAFC",
                      color: "#64748B",
                      fontSize: 11,
                      fontWeight: 800,
                      letterSpacing: 0.6,
                      py: 2,
                    }}
                  >
                    {heading}
                  </TableCell>
                )
              )}
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Box sx={{ py: 8 }}>
                    <CircularProgress size={32} />
                    <Typography color="text.secondary" fontSize={13} sx={{ mt: 2 }}>
                      Loading teams...
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : filteredTeams.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Box sx={{ py: 8 }}>
                    <Avatar sx={{ width: 58, height: 58, mx: "auto", bgcolor: "#F1F5F9", color: "#94A3B8" }}>
                      <GroupsRounded fontSize="large" />
                    </Avatar>
                    <Typography fontWeight={700} sx={{ mt: 2 }}>
                      No teams found
                    </Typography>
                    <Typography color="text.secondary" fontSize={13} sx={{ mt: 0.5 }}>
                      Try changing your search or department filter.
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              filteredTeams.map((team) => {
                const members =
                  team._count?.users ?? team.userCount ?? 0;

                const tickets =
                  team._count?.tickets ?? team.ticketCount ?? 0;

                const departmentName =
                  team.department?.name || team.departmentName || "—";

                return (
                  <TableRow
                    key={team.id}
                    hover
                    sx={{
                      "&:last-child td": { borderBottom: 0 },
                      "&:hover": { bgcolor: "#F8FAFC" },
                    }}
                  >
                    <TableCell sx={{ py: 2 }}>
                      <Box display="flex" alignItems="center" gap={1.5}>
                        <Avatar
                          variant="rounded"
                          sx={{
                            width: 42,
                            height: 42,
                            bgcolor: "#EFF6FF",
                            color: "#2563EB",
                            borderRadius: 2.5,
                          }}
                        >
                          <GroupsRounded />
                        </Avatar>

                        <Box>
                          <Typography
                            fontWeight={750}
                            fontSize={14}
                            color="#1D4ED8"
                            onClick={() => navigate(`/teams/${team.id}`)}
                            sx={{
                              cursor: "pointer",
                              "&:hover": { textDecoration: "underline" },
                            }}
                          >
                            {team.name}
                          </Typography>
                          <Typography fontSize={11} color="text.secondary">
                            Support team
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <BusinessRounded sx={{ fontSize: 17, color: "#94A3B8" }} />
                        <Typography fontSize={13} fontWeight={600}>
                          {departmentName}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Typography
                        fontSize={13}
                        color="text.secondary"
                        sx={{
                          maxWidth: 260,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {team.description || "No description provided"}
                      </Typography>
                    </TableCell>

                    <TableCell align="center">
                      <Chip
                        label={members}
                        size="small"
                        sx={{
                          minWidth: 42,
                          fontWeight: 700,
                          bgcolor: "#F1F5F9",
                          color: "#334155",
                        }}
                      />
                    </TableCell>

                    <TableCell align="center">
                      <Chip
                        label={tickets}
                        size="small"
                        sx={{
                          minWidth: 42,
                          fontWeight: 700,
                          bgcolor: "#FFF7ED",
                          color: "#C2410C",
                        }}
                      />
                    </TableCell>

                    <TableCell align="center">
                      <Chip
                        label={team.active ? "ACTIVE" : "INACTIVE"}
                        color={team.active ? "success" : "error"}
                        size="small"
                        sx={{ fontWeight: 750, fontSize: 10 }}
                      />
                    </TableCell>

                    <TableCell align="center">
                      <Box display="flex" alignItems="center" justifyContent="center" gap={0.5}>
                        <Tooltip title="Edit Team">
                          <IconButton
                            size="small"
                            onClick={() => handleEdit(team)}
                            sx={{
                              color: "#FFFFFF",
                              bgcolor: "#2563EB",
                              borderRadius: 2,
                              "&:hover": { bgcolor: "#1D4ED8" },
                            }}
                          >
                            <EditRounded fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        {team.active ? (
                          <Tooltip title="Deactivate Team">
                            <IconButton
                              size="small"
                              onClick={() => handleDelete(team)}
                              sx={{
                                color: "#DC2626",
                                bgcolor: "#FEF2F2",
                                borderRadius: 2,
                                "&:hover": { bgcolor: "#FEE2E2" },
                              }}
                            >
                              <DeleteOutlineRounded fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        ) : (
                          <Tooltip title="Activate Team">
                            <IconButton
                              size="small"
                              onClick={() => handleActivate(team)}
                              disabled={activatingTeamId === team.id}
                              sx={{
                                color: "#15803D",
                                bgcolor: "#F0FDF4",
                                borderRadius: 2,
                                "&:hover": { bgcolor: "#DCFCE7" },
                              }}
                            >
                              {activatingTeamId === team.id ? (
                                <CircularProgress size={17} />
                              ) : (
                                <RefreshRounded fontSize="small" />
                              )}
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Create / Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: { borderRadius: 4, p: 1 },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box display="flex" justifyContent="space-between" alignItems="flex-start">
            <Box display="flex" alignItems="center" gap={1.5}>
              <Avatar sx={{ bgcolor: "#EFF6FF", color: "#2563EB" }}>
                <GroupsRounded />
              </Avatar>
              <Box>
                <Typography fontSize={19} fontWeight={800}>
                  {editMode ? "Edit Team" : "Create New Team"}
                </Typography>
                <Typography fontSize={12} color="text.secondary">
                  {editMode
                    ? "Update your team information"
                    : "Add a new support team to your organization"}
                </Typography>
              </Box>
            </Box>

            <IconButton onClick={handleCloseDialog} disabled={saving} size="small">
              <CloseRounded />
            </IconButton>
          </Box>
        </DialogTitle>

        <Divider />

        <DialogContent>
          <Box sx={{ pt: 2, display: "flex", flexDirection: "column", gap: 2.5 }}>
            <TextField
              fullWidth
              required
              label="Team Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter team name"
              sx={inputSx}
            />

            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the team's responsibilities..."
              sx={inputSx}
            />

            <TextField
              select
              fullWidth
              required
              label="Department"
              name="departmentId"
              value={form.departmentId}
              onChange={handleChange}
              sx={inputSx}
            >
              {departments.map((department) => (
                <MenuItem key={department.id} value={department.id}>
                  {department.name}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </DialogContent>

        <Divider />

        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button
            onClick={handleCloseDialog}
            disabled={saving}
            sx={{ borderRadius: 2.5, textTransform: "none", fontWeight: 700 }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={saving}
            startIcon={
              saving ? (
                <CircularProgress size={17} color="inherit" />
              ) : !editMode ? (
                <AddRounded />
              ) : (
                <EditRounded />
              )
            }
            sx={{
              borderRadius: 2.5,
              px: 3,
              textTransform: "none",
              fontWeight: 700,
              boxShadow: "none",
            }}
          >
            {saving
              ? "Saving..."
              : editMode
                ? "Update Team"
                : "Create Team"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Deactivate Confirmation */}
      <ConfirmDialog
        open={deleteDialog}
        title="Deactivate Team"
        message={
          deleteTeam
            ? `Are you sure you want to deactivate "${deleteTeam.name}"?`
            : ""
        }
        onCancel={() => {
          setDeleteDialog(false);
          setDeleteTeam(null);
        }}
        onConfirm={confirmDelete}
      />
    </Box>
  );
}
