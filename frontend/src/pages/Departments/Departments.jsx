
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
  Stack,
  Avatar,
  Divider,
  InputAdornment,
} from "@mui/material";

import {
  AddRounded,
  SearchRounded,
  RefreshRounded,
  EditRounded,
  DeleteOutlineRounded,
  BusinessRounded,
  GroupsRounded,
  PeopleAltRounded,
  CloseRounded,
  ApartmentRounded,
} from "@mui/icons-material";

import toast from "react-hot-toast";

import DashboardHeader from "../../components/dashboard/DashboardHeader";

import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deactivateDepartment,
  activateDepartment,
} from "../../api/department.api";

import ConfirmDialog from "../../components/common/ConfirmDialog";

const cardStyle = {
  p: 3,
  height: "100%",
  borderRadius: 4,
  border: "1px solid #E5E7EB",
  boxShadow: "0 2px 10px rgba(15, 23, 42, 0.03)",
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
          <Typography
            color="text.secondary"
            fontWeight={600}
            fontSize={13}
          >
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

const inputStyle = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 2.5,
  },
};

export default function Departments() {
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deleteDepartment, setDeleteDepartment] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  useEffect(() => {
    loadDepartments();
  }, []);

  async function loadDepartments() {
    try {
      setLoading(true);

      const data = await getDepartments();

      setDepartments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Unable to load departments:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to load departments"
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setForm({
      name: "",
      description: "",
    });
  }

  function handleCreate() {
    setEditMode(false);
    setSelectedDepartment(null);
    resetForm();
    setDialogOpen(true);
  }

  function handleEdit(department) {
    setEditMode(true);
    setSelectedDepartment(department);

    setForm({
      name: department.name || "",
      description: department.description || "",
    });

    setDialogOpen(true);
  }

  function handleCloseDialog() {
    if (saving) return;

    setDialogOpen(false);
    setSelectedDepartment(null);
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
      toast.error("Department name is required");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
      };

      if (editMode) {
        await updateDepartment(selectedDepartment.id, payload);

        toast.success("Department updated successfully");
      } else {
        await createDepartment(payload);

        toast.success("Department created successfully");
      }

      setDialogOpen(false);
      setSelectedDepartment(null);
      resetForm();

      await loadDepartments();
    } catch (error) {
      console.error("Unable to save department:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to save department"
      );
    } finally {
      setSaving(false);
    }
  }

  function handleDelete(department) {
    setDeleteDepartment(department);
    setDeleteDialog(true);
  }

  async function confirmDelete() {
    if (!deleteDepartment) return;

    try {
      await deactivateDepartment(deleteDepartment.id);

      toast.success("Department deactivated successfully");

      setDeleteDialog(false);
      setDeleteDepartment(null);

      await loadDepartments();
    } catch (error) {
      console.error("Unable to deactivate department:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to deactivate department"
      );
    }
  }

  async function handleActivate(department) {
    try {
      await activateDepartment(department.id);

      toast.success("Department activated successfully");

      await loadDepartments();
    } catch (error) {
      console.error("Unable to activate department:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to activate department"
      );
    }
  }

  const filteredDepartments = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return departments;

    return departments.filter(
      (department) =>
        department.name?.toLowerCase().includes(keyword) ||
        department.description?.toLowerCase().includes(keyword)
    );
  }, [departments, search]);

  const totalUsers = departments.reduce(
    (sum, department) => sum + (department._count?.users || 0),
    0
  );

  const totalTeams = departments.reduce(
    (sum, department) => sum + (department._count?.teams || 0),
    0
  );

  const activeDepartments = departments.filter(
    (department) => department.active === true
  ).length;

  const inactiveDepartments = departments.length - activeDepartments;

  return (
    <Box sx={{ pb: 4 }}>
      {/* PAGE HEADER */}
      <DashboardHeader
        title="Department Management"
        subtitle="Manage organizational departments and their structure"
        buttonText="Create Department"
        onButtonClick={handleCreate}
      />

      {/* SUMMARY CARDS */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Total Departments"
            value={departments.length}
            icon={<BusinessRounded sx={{ fontSize: 27 }} />}
            color="#2563EB"
            background="#EFF6FF"
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Active Departments"
            value={activeDepartments}
            icon={<ApartmentRounded sx={{ fontSize: 27 }} />}
            color="#16A34A"
            background="#F0FDF4"
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Total Users"
            value={totalUsers}
            icon={<PeopleAltRounded sx={{ fontSize: 27 }} />}
            color="#7C3AED"
            background="#F5F3FF"
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Total Teams"
            value={totalTeams}
            icon={<GroupsRounded sx={{ fontSize: 27 }} />}
            color="#EA580C"
            background="#FFF7ED"
          />
        </Grid>
      </Grid>

      {/* SEARCH TOOLBAR */}
      <Paper
        elevation={0}
        sx={{
          ...cardStyle,
          p: 2,
          mb: 3,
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
            placeholder="Search departments by name or description..."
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

          <Button
            variant="outlined"
            startIcon={<RefreshRounded />}
            onClick={loadDepartments}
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

      {/* DEPARTMENT DIRECTORY */}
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
              Department Directory
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 0.5 }}
            >
              {filteredDepartments.length} department
              {filteredDepartments.length === 1 ? "" : "s"} found
            </Typography>
          </Box>

          <Stack direction="row" spacing={1}>
            <Chip
              label={`${activeDepartments} active`}
              color="success"
              variant="outlined"
              size="small"
            />

            <Chip
              label={`${inactiveDepartments} inactive`}
              color="default"
              variant="outlined"
              size="small"
            />
          </Stack>
        </Box>

        <Divider />

        <TableContainer sx={{ overflowX: "auto" }}>
          <Table stickyHeader sx={{ minWidth: 900 }}>
            <TableHead>
              <TableRow>
                {[
                  "Department",
                  "Description",
                  "Users",
                  "Teams",
                  "Status",
                  "Actions",
                ].map((heading) => (
                  <TableCell
                    key={heading}
                    align={
                      ["Users", "Teams", "Status", "Actions"].includes(heading)
                        ? "center"
                        : "left"
                    }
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
                  <TableCell colSpan={6} align="center">
                    <Box sx={{ py: 8 }}>
                      <CircularProgress />

                      <Typography color="text.secondary" sx={{ mt: 2 }}>
                        Loading departments...
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : filteredDepartments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Box sx={{ py: 8 }}>
                      <BusinessRounded
                        sx={{ fontSize: 48, color: "#CBD5E1" }}
                      />

                      <Typography fontWeight={700} sx={{ mt: 1 }}>
                        No departments found
                      </Typography>

                      <Typography color="text.secondary" variant="body2">
                        Try changing your search or create a new department.
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                filteredDepartments.map((department) => {
                  const isActive = department.active === true;

                  return (
                    <TableRow
                      key={department.id}
                      hover
                      onClick={() =>
                        navigate(`/departments/${department.id}`)
                      }
                      sx={{
                        cursor: "pointer",
                        "&:last-child td": { borderBottom: 0 },
                        "&:hover": { bgcolor: "#F8FAFC" },
                      }}
                    >
                      {/* DEPARTMENT */}
                      <TableCell sx={{ py: 2 }}>
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={1.5}
                        >
                          <Avatar
                            variant="rounded"
                            sx={{
                              width: 42,
                              height: 42,
                              borderRadius: 2,
                              bgcolor: "#E8F1FB",
                              color: "#005BAC",
                            }}
                          >
                            <BusinessRounded />
                          </Avatar>

                          <Box>
                            <Typography
                              fontWeight={700}
                              color="#1D4ED8"
                              sx={{
                                "&:hover": {
                                  textDecoration: "underline",
                                },
                              }}
                            >
                              {department.name}
                            </Typography>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              View department details
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* DESCRIPTION */}
                      <TableCell>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            maxWidth: 300,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                          }}
                        >
                          {department.description || "No description provided"}
                        </Typography>
                      </TableCell>

                      {/* USERS */}
                      <TableCell align="center">
                        <Chip
                          icon={<PeopleAltRounded sx={{ fontSize: "16px !important" }} />}
                          label={department._count?.users || 0}
                          size="small"
                          variant="outlined"
                          sx={{
                            borderRadius: 2,
                            fontWeight: 700,
                          }}
                        />
                      </TableCell>

                      {/* TEAMS */}
                      <TableCell align="center">
                        <Chip
                          icon={<GroupsRounded sx={{ fontSize: "16px !important" }} />}
                          label={department._count?.teams || 0}
                          size="small"
                          variant="outlined"
                          sx={{
                            borderRadius: 2,
                            fontWeight: 700,
                          }}
                        />
                      </TableCell>

                      {/* STATUS */}
                      <TableCell align="center">
                        <Chip
                          label={isActive ? "ACTIVE" : "INACTIVE"}
                          color={isActive ? "success" : "default"}
                          size="small"
                          sx={{
                            fontWeight: 800,
                            minWidth: 82,
                          }}
                        />
                      </TableCell>

                      {/* ACTIONS */}
                      <TableCell
                        align="center"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <Stack
                          direction="row"
                          spacing={0.5}
                          justifyContent="center"
                        >
                          <Tooltip title="Edit Department">
                            <IconButton
                              size="small"
                              onClick={() => handleEdit(department)}
                              sx={{
                                color: "#FFFFFF",
                                bgcolor: "#2563EB",
                                borderRadius: 2,
                                "&:hover": {
                                  bgcolor: "#1D4ED8",
                                },
                              }}
                            >
                              <EditRounded fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          {isActive ? (
                            <Tooltip title="Deactivate Department">
                              <IconButton
                                size="small"
                                onClick={() => handleDelete(department)}
                                sx={{
                                  color: "#DC2626",
                                  bgcolor: "#FEF2F2",
                                  borderRadius: 2,
                                  "&:hover": {
                                    bgcolor: "#FEE2E2",
                                  },
                                }}
                              >
                                <DeleteOutlineRounded fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          ) : (
                            <Tooltip title="Activate Department">
                              <IconButton
                                size="small"
                                onClick={() => handleActivate(department)}
                                sx={{
                                  color: "#16A34A",
                                  bgcolor: "#F0FDF4",
                                  borderRadius: 2,
                                  "&:hover": {
                                    bgcolor: "#DCFCE7",
                                  },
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

      {/* CREATE / EDIT DIALOG */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: 4,
          },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
          >
            <Box>
              <Typography fontSize={20} fontWeight={800}>
                {editMode ? "Edit Department" : "Create New Department"}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                {editMode
                  ? "Update the department information."
                  : "Add a new department to your organization."}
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
              label="Department Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              sx={inputStyle}
            />

            <TextField
              fullWidth
              multiline
              minRows={4}
              label="Description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the department's responsibilities..."
              sx={inputStyle}
            />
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
            startIcon={
              saving
                ? null
                : editMode
                  ? <EditRounded />
                  : <AddRounded />
            }
            sx={{
              borderRadius: 2,
              px: 3,
              bgcolor: "#2563EB",
              "&:hover": {
                bgcolor: "#1D4ED8",
              },
            }}
          >
            {saving
              ? "Saving..."
              : editMode
                ? "Update Department"
                : "Create Department"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* DEACTIVATE CONFIRMATION */}
      <ConfirmDialog
        open={deleteDialog}
        title="Deactivate Department"
        message={
          deleteDepartment
            ? `Are you sure you want to deactivate "${deleteDepartment.name}"?`
            : ""
        }
        onCancel={() => {
          setDeleteDialog(false);
          setDeleteDepartment(null);
        }}
        onConfirm={confirmDelete}
      />
    </Box>
  );
}
