
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import {
  AddRounded,
  SearchRounded,
  RefreshRounded,
  EditRounded,
  PersonRounded,
  PeopleAltRounded,
  PersonOffRounded,
  CloseRounded,
  BusinessRounded,
  GroupsRounded,
  MailOutlineRounded,
  LockOutlined,
  BadgeRounded,
} from "@mui/icons-material";

import toast from "react-hot-toast";

import DashboardHeader from "../../components/dashboard/DashboardHeader";

import {
  getUsers,
  createUser,
  deactivateUser,
  activateUser,
} from "../../api/user.api";

import {
  getRoles,
  getDepartments,
  getTeams,
} from "../../api/lookup.api";

import ConfirmDialog from "../../components/common/ConfirmDialog";

const cardStyle = {
  p: 3,
  borderRadius: 4,
  border: "1px solid #E5E7EB",
  boxShadow: "0 2px 10px rgba(15, 23, 42, 0.03)",
  height: "100%",
};

const inputStyle = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 2.5,
  },
};

function StatCard({ title, value, icon, color, background }) {
  return (
    <Paper elevation={0} sx={cardStyle}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={2}
      >
        <Box>
          <Typography color="text.secondary" fontWeight={600} fontSize={13}>
            {title}
          </Typography>

          <Typography
            sx={{
              mt: 1,
              fontSize: 34,
              fontWeight: 800,
              color: "#172B4D",
              lineHeight: 1.2,
            }}
          >
            {value}
          </Typography>
        </Box>

        <Box
          sx={{
            width: 50,
            height: 50,
            borderRadius: 3,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: background,
            color,
          }}
        >
          {icon}
        </Box>
      </Stack>
    </Paper>
  );
}

export default function Users() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [teams, setTeams] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    roleId: "",
    departmentId: "",
    teamId: "",
  });

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deleteUser, setDeleteUser] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);

      const [usersData, rolesData, departmentsData, teamsData] =
        await Promise.all([
          getUsers(),
          getRoles(),
          getDepartments(),
          getTeams(),
        ]);

      setUsers(Array.isArray(usersData) ? usersData : []);
      setRoles(Array.isArray(rolesData) ? rolesData : []);
      setDepartments(Array.isArray(departmentsData) ? departmentsData : []);
      setTeams(Array.isArray(teamsData) ? teamsData : []);
    } catch (error) {
      console.error("Unable to load users:", error);

      toast.error(
        error.response?.data?.message || "Unable to load users"
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadUsersOnly() {
    try {
      const data = await getUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Unable to refresh users:", error);

      toast.error(
        error.response?.data?.message || "Unable to refresh users"
      );
    }
  }

  function resetForm() {
    setForm({
      name: "",
      email: "",
      password: "",
      roleId: "",
      departmentId: "",
      teamId: "",
    });
  }

  function handleCreate() {
    resetForm();
    setDialogOpen(true);
  }

  function handleCloseDialog() {
    if (saving) return;
    setDialogOpen(false);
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
    if (saving) return;

    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }

    if (!form.email.trim()) {
      toast.error("Email is required");
      return;
    }

    if (!form.password) {
      toast.error("Password is required");
      return;
    }

    if (!form.roleId) {
      toast.error("Please select a role");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        roleId: form.roleId,
        departmentId: form.departmentId || null,
        teamId: form.teamId || null,
      };

      await createUser(payload);

      toast.success("User created successfully");

      setDialogOpen(false);
      resetForm();

      await loadUsersOnly();
    } catch (error) {
      console.error("Create user error:", error);

      toast.error(
        error.response?.data?.message || "Unable to create user"
      );
    } finally {
      setSaving(false);
    }
  }

  function handleUserClick(user) {
    navigate(`/users/${user.id}`);
  }

  function handleEdit(user) {
    navigate(`/users/${user.id}/edit`);
  }

  function handleDelete(user) {
    setDeleteUser(user);
    setDeleteDialog(true);
  }

  async function confirmDelete() {
    if (!deleteUser) return;

    try {
      await deactivateUser(deleteUser.id);

      toast.success("User deactivated successfully");

      setDeleteDialog(false);
      setDeleteUser(null);

      await loadUsersOnly();
    } catch (error) {
      console.error("Unable to deactivate user:", error);

      toast.error(
        error.response?.data?.message || "Unable to deactivate user"
      );
    }
  }

  async function handleActivate(user) {
    try {
      await activateUser(user.id);

      toast.success("User activated successfully");

      await loadUsersOnly();
    } catch (error) {
      console.error("Unable to activate user:", error);

      toast.error(
        error.response?.data?.message || "Unable to activate user"
      );
    }
  }

  const filteredUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !keyword ||
        user.name?.toLowerCase().includes(keyword) ||
        user.email?.toLowerCase().includes(keyword) ||
        user.role?.name?.toLowerCase().includes(keyword) ||
        user.department?.name?.toLowerCase().includes(keyword) ||
        user.team?.name?.toLowerCase().includes(keyword);

      const userDepartmentId =
        user.departmentId || user.department?.id || "";

      const matchesDepartment =
        !departmentFilter ||
        String(userDepartmentId) === String(departmentFilter);

      return matchesSearch && matchesDepartment;
    });
  }, [users, search, departmentFilter]);

  const activeUsers = users.filter(
    (user) => user.active === true || user.status === "ACTIVE"
  ).length;

  const inactiveUsers = users.length - activeUsers;

  return (
    <Box sx={{ pb: 4 }}>
      <DashboardHeader
        title="User Management"
        subtitle="Manage users, organizational details and account status"
        buttonText="Create User"
        onButtonClick={handleCreate}
      />

      {/* SUMMARY CARDS */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatCard
            title="Total Users"
            value={users.length}
            icon={<PeopleAltRounded sx={{ fontSize: 27 }} />}
            color="#2563EB"
            background="#EFF6FF"
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <StatCard
            title="Active Users"
            value={activeUsers}
            icon={<PersonRounded sx={{ fontSize: 27 }} />}
            color="#16A34A"
            background="#F0FDF4"
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <StatCard
            title="Inactive Users"
            value={inactiveUsers}
            icon={<PersonOffRounded sx={{ fontSize: 27 }} />}
            color="#EA580C"
            background="#FFF7ED"
          />
        </Grid>
      </Grid>

      {/* SEARCH AND FILTERS */}
      <Paper
        elevation={0}
        sx={{
          ...cardStyle,
          mb: 3,
          p: 2,
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          alignItems={{ xs: "stretch", md: "center" }}
        >
          <TextField
            fullWidth
            size="small"
            placeholder="Search by name, email, role, department or team..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            sx={{ flex: 1, ...inputStyle }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded color="action" />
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
            sx={{ minWidth: { xs: "100%", md: 220 }, ...inputStyle }}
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
              borderRadius: 2.5,
              minHeight: 40,
              whiteSpace: "nowrap",
            }}
          >
            Refresh
          </Button>
        </Stack>
      </Paper>

      {/* USER DIRECTORY */}
      <Paper
        elevation={0}
        sx={{
          border: "1px solid #E5E7EB",
          borderRadius: 4,
          overflow: "hidden",
          boxShadow: "0 2px 10px rgba(15, 23, 42, 0.03)",
        }}
      >
        <Box
          sx={{
            px: 3,
            py: 2.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <Box>
            <Typography fontWeight={800} fontSize={17} color="#172B4D">
              User Directory
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {filteredUsers.length} user
              {filteredUsers.length === 1 ? "" : "s"} found
            </Typography>
          </Box>

          <Chip
            label={`${activeUsers} active`}
            color="success"
            variant="outlined"
            size="small"
          />
        </Box>

        <Divider />

        <TableContainer sx={{ overflowX: "auto" }}>
          <Table stickyHeader sx={{ minWidth: 1050 }}>
            <TableHead>
              <TableRow>
                {[
                  "User",
                  "Email",
                  "Role",
                  "Department",
                  "Team",
                  "Status",
                  "Actions",
                ].map((heading) => (
                  <TableCell
                    key={heading}
                    align={heading === "Status" || heading === "Actions" ? "center" : "left"}
                    sx={{
                      bgcolor: "#F8FAFC",
                      color: "#475569",
                      fontWeight: 800,
                      fontSize: 12,
                      textTransform: "uppercase",
                      letterSpacing: 0.4,
                      py: 2,
                    }}
                  >
                    {heading}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Box sx={{ py: 8 }}>
                      <CircularProgress />
                      <Typography color="text.secondary" sx={{ mt: 2 }}>
                        Loading users...
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Box sx={{ py: 8 }}>
                      <PeopleAltRounded
                        sx={{ fontSize: 46, color: "#CBD5E1" }}
                      />
                      <Typography fontWeight={700} sx={{ mt: 1 }}>
                        No users found
                      </Typography>
                      <Typography color="text.secondary" variant="body2">
                        Try changing your search or department filter.
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => {
                  const departmentName =
                    user.department?.name || user.departmentName || "—";

                  const teamName =
                    user.team?.name || user.teamName || "—";

                  const roleName =
                    user.role?.name || user.roleName || "—";

                  const isActive =
                    user.active === true || user.status === "ACTIVE";

                  return (
                    <TableRow
                      key={user.id}
                      hover
                      sx={{
                        "&:last-child td": { borderBottom: 0 },
                        "&:hover": { bgcolor: "#F8FAFC" },
                      }}
                    >
                      <TableCell sx={{ py: 2 }}>
                        <Stack direction="row" alignItems="center" spacing={1.5}>
                          <Avatar
                            sx={{
                              width: 40,
                              height: 40,
                              bgcolor: "#E8F1FB",
                              color: "#005BAC",
                              fontWeight: 800,
                            }}
                          >
                            {user.name?.charAt(0)?.toUpperCase() || "U"}
                          </Avatar>

                          <Box>
                            <Typography
                              fontWeight={700}
                              color="#1D4ED8"
                              sx={{
                                cursor: "pointer",
                                "&:hover": { textDecoration: "underline" },
                              }}
                              onClick={() => handleUserClick(user)}
                            >
                              {user.name || "Unnamed user"}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              View user details
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <MailOutlineRounded
                            sx={{ fontSize: 17, color: "#94A3B8" }}
                          />
                          <Typography variant="body2">
                            {user.email || "—"}
                          </Typography>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Chip
                          icon={<BadgeRounded sx={{ fontSize: "16px !important" }} />}
                          label={roleName}
                          size="small"
                          variant="outlined"
                          sx={{
                            borderRadius: 2,
                            fontWeight: 700,
                            bgcolor: "#F8FAFC",
                          }}
                        />
                      </TableCell>

                      <TableCell>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <BusinessRounded
                            sx={{ fontSize: 17, color: "#94A3B8" }}
                          />
                          <Typography variant="body2">{departmentName}</Typography>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <GroupsRounded
                            sx={{ fontSize: 17, color: "#94A3B8" }}
                          />
                          <Typography variant="body2">{teamName}</Typography>
                        </Stack>
                      </TableCell>

                      <TableCell align="center">
                        <Chip
                          label={isActive ? "ACTIVE" : "INACTIVE"}
                          color={isActive ? "success" : "default"}
                          size="small"
                          sx={{ fontWeight: 800, minWidth: 82 }}
                        />
                      </TableCell>

                      <TableCell align="center">
                        <Stack
                          direction="row"
                          spacing={0.5}
                          justifyContent="center"
                        >
                          <Tooltip title="Edit User">
                            <IconButton
                              size="small"
                              onClick={() => handleEdit(user)}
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

                          {isActive ? (
                            <Tooltip title="Deactivate User">
                              <IconButton
                                size="small"
                                onClick={() => handleDelete(user)}
                                sx={{
                                  color: "#DC2626",
                                  bgcolor: "#FEF2F2",
                                  borderRadius: 2,
                                  "&:hover": { bgcolor: "#FEE2E2" },
                                }}
                              >
                                <PersonOffRounded fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          ) : (
                            <Tooltip title="Activate User">
                              <IconButton
                                size="small"
                                onClick={() => handleActivate(user)}
                                sx={{
                                  color: "#16A34A",
                                  bgcolor: "#F0FDF4",
                                  borderRadius: 2,
                                  "&:hover": { bgcolor: "#DCFCE7" },
                                }}
                              >
                                <RefreshRounded fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* CREATE USER DIALOG */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: { borderRadius: 4 },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Box>
              <Typography fontSize={20} fontWeight={800}>
                Create New User
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Add a user to the application.
              </Typography>
            </Box>

            <IconButton onClick={handleCloseDialog} disabled={saving}>
              <CloseRounded />
            </IconButton>
          </Stack>
        </DialogTitle>

        <Divider />

        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 2 }}>
            <TextField
              fullWidth
              required
              label="Full Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              sx={inputStyle}
            />

            <TextField
              fullWidth
              required
              label="Email Address"
              name="email"
              type="email"
              autoComplete="new-email"
              value={form.email}
              onChange={handleChange}
              sx={inputStyle}
            />

            <TextField
              fullWidth
              required
              label="Password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={handleChange}
              sx={inputStyle}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlined color="action" fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />

            <Divider />

            <Typography fontWeight={800} color="#334155">
              Organizational Details
            </Typography>

            <TextField
              select
              fullWidth
              required
              label="Role"
              name="roleId"
              value={form.roleId}
              onChange={handleChange}
              sx={inputStyle}
              helperText="Role is for user identification. Access is controlled through Permission Sets."
            >
              <MenuItem value="">Select Role</MenuItem>
              {roles.map((role) => (
                <MenuItem key={role.id} value={role.id}>
                  {role.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              fullWidth
              label="Department"
              name="departmentId"
              value={form.departmentId}
              onChange={handleChange}
              sx={inputStyle}
            >
              <MenuItem value="">Select Department</MenuItem>
              {departments.map((department) => (
                <MenuItem key={department.id} value={department.id}>
                  {department.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              fullWidth
              label="Team"
              name="teamId"
              value={form.teamId}
              onChange={handleChange}
              sx={inputStyle}
            >
              <MenuItem value="">Select Team</MenuItem>
              {teams.map((team) => (
                <MenuItem key={team.id} value={team.id}>
                  {team.name}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>

        <Divider />

        <DialogActions sx={{ p: 2.5 }}>
          <Button
            onClick={handleCloseDialog}
            disabled={saving}
            sx={{ borderRadius: 2 }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={saving}
            startIcon={saving ? null : <AddRounded />}
            sx={{
              borderRadius: 2,
              px: 3,
              bgcolor: "#2563EB",
              "&:hover": { bgcolor: "#1D4ED8" },
            }}
          >
            {saving ? "Creating..." : "Create User"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* DEACTIVATE CONFIRMATION */}
      <ConfirmDialog
        open={deleteDialog}
        title="Deactivate User"
        message={
          deleteUser
            ? `Are you sure you want to deactivate "${deleteUser.name}"?`
            : ""
        }
        onCancel={() => {
          setDeleteDialog(false);
          setDeleteUser(null);
        }}
        onConfirm={confirmDelete}
      />
    </Box>
  );
}
