
import { useEffect, useMemo, useState } from "react";

import {
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Chip,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Tooltip,
  InputAdornment,
  Card,
  CardContent,
  Stack,
  Avatar,
  Divider,
} from "@mui/material";

import {
  AddRounded,
  EditRounded,
  RefreshRounded,
  SearchRounded,
  AdminPanelSettingsRounded,
  GroupsRounded,
  CheckCircleRounded,
  BlockRounded,
  CloseRounded,
} from "@mui/icons-material";

import Can from "../../components/permissions/Can";
import toast from "react-hot-toast";

import {
  getRoles,
  createRole,
  updateRole,
  deactivateRole,
} from "../../api/role.api";

export default function Roles() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  const getPayload = (response) => response?.data ?? response;

  const loadRoles = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getRoles();
      const payload = getPayload(response);

      setRoles(
        Array.isArray(payload)
          ? payload
          : payload?.roles || []
      );
    } catch (err) {
      const message =
        err.response?.data?.message || "Unable to load roles";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoles();
  }, []);

  const activeRoles = roles.filter((role) => role.active).length;
  const inactiveRoles = roles.length - activeRoles;

  const filteredRoles = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return roles;

    return roles.filter(
      (role) =>
        role.name?.toLowerCase().includes(keyword) ||
        role.description?.toLowerCase().includes(keyword)
    );
  }, [roles, search]);

  const openCreateDialog = () => {
    setEditingRole(null);
    setForm({
      name: "",
      description: "",
    });
    setDialogOpen(true);
  };

  const openEditDialog = (role) => {
    setEditingRole(role);

    setForm({
      name: role.name || "",
      description: role.description || "",
    });

    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error("Role name is required");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
      };

      if (editingRole) {
        await updateRole(editingRole.id, payload);
        toast.success("Role updated successfully");
      } else {
        await createRole(payload);
        toast.success("Role created successfully");
      }

      setDialogOpen(false);
      await loadRoles();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Unable to save role"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (role) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${role.name}?`
    );

    if (!confirmed) return;

    try {
      await deactivateRole(role.id);
      toast.success("Role deactivated successfully");
      await loadRoles();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Unable to deactivate role"
      );
    }
  };

  const getRoleInitial = (name) => {
    return name?.charAt(0)?.toUpperCase() || "R";
  };

  const getRoleColor = (name) => {
    const colors = [
      { bg: "#EAF2FF", color: "#2563EB" },
      { bg: "#E8F7F0", color: "#15966A" },
      { bg: "#F3EAFE", color: "#8B5CF6" },
      { bg: "#FFF3E8", color: "#EA7A24" },
    ];

    const index =
      (name?.charCodeAt(0) || 0) % colors.length;

    return colors[index];
  };

  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        minHeight: "100%",
        bgcolor: "#F8FAFC",
      }}
    >
      {/* Page Header */}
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
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Avatar
              sx={{
                width: 46,
                height: 46,
                bgcolor: "#EAF2FF",
                color: "#005BAC",
                borderRadius: 2.5,
              }}
            >
              <AdminPanelSettingsRounded />
            </Avatar>

            <Box>
              <Typography
                variant="h4"
                fontWeight={800}
                color="#172B4D"
                sx={{ fontSize: { xs: 24, md: 30 } }}
              >
                Role Management
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.3 }}
              >
                Manage application roles and their organisational purpose.
              </Typography>
            </Box>
          </Stack>
        </Box>

        <Stack direction="row" spacing={1}>
          <Tooltip title="Refresh roles">
            <IconButton
              onClick={loadRoles}
              disabled={loading}
              sx={{
                bgcolor: "#FFFFFF",
                border: "1px solid #E2E8F0",
                borderRadius: 2.5,
                width: 42,
                height: 42,
                "&:hover": { bgcolor: "#F1F5F9" },
              }}
            >
              <RefreshRounded />
            </IconButton>
          </Tooltip>

          <Can permission="role.create">
            <Button
              variant="contained"
              startIcon={<AddRounded />}
              onClick={openCreateDialog}
              sx={{
                borderRadius: 2.5,
                px: 2.5,
                fontWeight: 700,
                textTransform: "none",
                boxShadow: "none",
                bgcolor: "#005BAC",
                "&:hover": {
                  bgcolor: "#004A8C",
                  boxShadow: "none",
                },
              }}
            >
              Create Role
            </Button>
          </Can>
        </Stack>
      </Box>

      {/* Summary Cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(3, 1fr)",
          },
          gap: 2,
          mb: 3,
        }}
      >
        <Card
          elevation={0}
          sx={{
            border: "1px solid #E8EDF4",
            borderRadius: 3,
            bgcolor: "#FFFFFF",
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Stack direction="row" justifyContent="space-between">
              <Box>
                <Typography color="text.secondary" variant="body2">
                  Total Roles
                </Typography>
                <Typography
                  variant="h4"
                  fontWeight={800}
                  color="#172B4D"
                  sx={{ mt: 1 }}
                >
                  {roles.length}
                </Typography>
              </Box>

              <Avatar
                sx={{
                  bgcolor: "#EAF2FF",
                  color: "#2563EB",
                  width: 44,
                  height: 44,
                  borderRadius: 2.5,
                }}
              >
                <GroupsRounded />
              </Avatar>
            </Stack>
          </CardContent>
        </Card>

        <Card
          elevation={0}
          sx={{
            border: "1px solid #E8EDF4",
            borderRadius: 3,
            bgcolor: "#FFFFFF",
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Stack direction="row" justifyContent="space-between">
              <Box>
                <Typography color="text.secondary" variant="body2">
                  Active Roles
                </Typography>
                <Typography
                  variant="h4"
                  fontWeight={800}
                  color="#15966A"
                  sx={{ mt: 1 }}
                >
                  {activeRoles}
                </Typography>
              </Box>

              <Avatar
                sx={{
                  bgcolor: "#E8F7F0",
                  color: "#15966A",
                  width: 44,
                  height: 44,
                  borderRadius: 2.5,
                }}
              >
                <CheckCircleRounded />
              </Avatar>
            </Stack>
          </CardContent>
        </Card>

        <Card
          elevation={0}
          sx={{
            border: "1px solid #E8EDF4",
            borderRadius: 3,
            bgcolor: "#FFFFFF",
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Stack direction="row" justifyContent="space-between">
              <Box>
                <Typography color="text.secondary" variant="body2">
                  Inactive Roles
                </Typography>
                <Typography
                  variant="h4"
                  fontWeight={800}
                  color="#64748B"
                  sx={{ mt: 1 }}
                >
                  {inactiveRoles}
                </Typography>
              </Box>

              <Avatar
                sx={{
                  bgcolor: "#F1F5F9",
                  color: "#64748B",
                  width: 44,
                  height: 44,
                  borderRadius: 2.5,
                }}
              >
                <BlockRounded />
              </Avatar>
            </Stack>
          </CardContent>
        </Card>
      </Box>

      {/* Error */}
      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Roles Table */}
      <Paper
        elevation={0}
        sx={{
          border: "1px solid #E8EDF4",
          borderRadius: 3,
          overflow: "hidden",
          bgcolor: "#FFFFFF",
        }}
      >
        <Box
          sx={{
            p: 2.5,
            display: "flex",
            justifyContent: "space-between",
            alignItems: { xs: "stretch", sm: "center" },
            flexDirection: { xs: "column", sm: "row" },
            gap: 2,
          }}
        >
          <Box>
            <Typography
              variant="h6"
              fontWeight={750}
              color="#172B4D"
            >
              Application Roles
            </Typography>

            <Typography variant="body2" color="text.secondary">
              View and maintain the roles configured in the portal.
            </Typography>
          </Box>

          <TextField
            size="small"
            placeholder="Search roles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{
              width: { xs: "100%", sm: 270 },
              "& .MuiOutlinedInput-root": {
                borderRadius: 2.5,
                bgcolor: "#F8FAFC",
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded color="action" />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        <Divider />

        {loading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              p: 7,
            }}
          >
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#F8FAFC" }}>
                  <TableCell sx={{ py: 2, fontWeight: 700 }}>
                    Role
                  </TableCell>

                  <TableCell sx={{ py: 2, fontWeight: 700 }}>
                    Description
                  </TableCell>

                  <TableCell
                    align="center"
                    sx={{ py: 2, fontWeight: 700 }}
                  >
                    Assigned Users
                  </TableCell>

                  <TableCell
                    align="center"
                    sx={{ py: 2, fontWeight: 700 }}
                  >
                    Status
                  </TableCell>

                  <TableCell
                    align="center"
                    sx={{ py: 2, fontWeight: 700 }}
                  >
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {filteredRoles.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <Box sx={{ py: 5 }}>
                        <GroupsRounded
                          sx={{
                            fontSize: 42,
                            color: "#CBD5E1",
                            mb: 1,
                          }}
                        />

                        <Typography fontWeight={600} color="#475569">
                          No roles found
                        </Typography>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                        >
                          Try another search or create a new role.
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRoles.map((role) => {
                    const roleColor = getRoleColor(role.name);

                    return (
                      <TableRow
                        key={role.id}
                        hover
                        sx={{
                          "&:last-child td": { borderBottom: 0 },
                          "&:hover": { bgcolor: "#FAFCFF" },
                        }}
                      >
                        <TableCell sx={{ py: 2 }}>
                          <Stack
                            direction="row"
                            spacing={1.5}
                            alignItems="center"
                          >
                            <Avatar
                              sx={{
                                width: 38,
                                height: 38,
                                bgcolor: roleColor.bg,
                                color: roleColor.color,
                                fontWeight: 800,
                                fontSize: 15,
                              }}
                            >
                              {getRoleInitial(role.name)}
                            </Avatar>

                            <Typography
                              fontWeight={700}
                              color="#172B4D"
                            >
                              {role.name}
                            </Typography>
                          </Stack>
                        </TableCell>

                        <TableCell sx={{ color: "#64748B" }}>
                          {role.description || "No description provided"}
                        </TableCell>

                        <TableCell align="center">
                          <Chip
                            icon={<GroupsRounded />}
                            label={role._count?.users ?? 0}
                            size="small"
                            sx={{
                              bgcolor: "#F1F5F9",
                              color: "#334155",
                              fontWeight: 700,
                              borderRadius: 2,
                              "& .MuiChip-icon": {
                                color: "#64748B",
                              },
                            }}
                          />
                        </TableCell>

                        <TableCell align="center">
                          <Chip
                            label={role.active ? "Active" : "Inactive"}
                            size="small"
                            color={role.active ? "success" : "default"}
                            sx={{
                              fontWeight: 700,
                              borderRadius: 2,
                              minWidth: 82,
                            }}
                          />
                        </TableCell>

                        <TableCell align="center">
                          <Stack
                            direction="row"
                            spacing={0.5}
                            justifyContent="center"
                          >
                            <Can permission="role.update">
                              <Tooltip title="Edit role">
                                <IconButton
                                  size="small"
                                  onClick={() => openEditDialog(role)}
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
                            </Can>

                            {role.active && (
                              <Can permission="role.deactivate">
                                <Tooltip title="Deactivate role">
                                  <IconButton
                                    size="small"
                                    onClick={() => handleDeactivate(role)}
                                    sx={{
                                      color: "#DC2626",
                                      bgcolor: "#FEF2F2",
                                      borderRadius: 2,
                                      "&:hover": {
                                        bgcolor: "#FEE2E2",
                                      },
                                    }}
                                  >
                                    <BlockRounded fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </Can>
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
        )}

        {!loading && roles.length > 0 && (
          <Box
            sx={{
              px: 2.5,
              py: 1.8,
              borderTop: "1px solid #E8EDF4",
              bgcolor: "#FAFCFF",
            }}
          >
            <Typography variant="caption" color="text.secondary">
              Showing {filteredRoles.length} of {roles.length} roles
            </Typography>
          </Box>
        )}
      </Paper>

      {/* Create/Edit Role Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => !saving && setDialogOpen(false)}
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
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Box>
              <Typography variant="h6" fontWeight={800}>
                {editingRole ? "Edit Role" : "Create New Role"}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                {editingRole
                  ? "Update the role details."
                  : "Add a new role to the application."}
              </Typography>
            </Box>

            <IconButton
              onClick={() => setDialogOpen(false)}
              disabled={saving}
              size="small"
            >
              <CloseRounded />
            </IconButton>
          </Stack>
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ pt: 2.5 }}>
          <TextField
            fullWidth
            label="Role Name"
            placeholder="e.g. ADMIN"
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
            margin="normal"
            autoFocus
          />

          <TextField
            fullWidth
            multiline
            rows={3}
            label="Description"
            placeholder="Describe the purpose of this role..."
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            margin="normal"
          />

          <Alert severity="info" sx={{ mt: 2, borderRadius: 2 }}>
            Roles identify users within the organisation. Access permissions
            are managed separately through Permission Sets.
          </Alert>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => setDialogOpen(false)}
            disabled={saving}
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
            onClick={handleSave}
            disabled={saving}
            sx={{
              px: 3,
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 700,
              boxShadow: "none",
            }}
          >
            {saving ? (
              <CircularProgress size={21} color="inherit" />
            ) : editingRole ? (
              "Save Changes"
            ) : (
              "Create Role"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
