
import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from "@mui/material";

import {
  AddRounded,
  AssignmentIndRounded,
  EditRounded,
  SecurityRounded,
} from "@mui/icons-material";

import {
  getPermissionModules,
  getPermissionSets,
  createPermissionSet,
  updatePermissionSet,
  getUserPermissionSets,
  assignPermissionSetsToUser,
} from "../../api/permissionSet.api";

import { getUsers } from "../../api/user.api";

const emptyForm = {
  name: "",
  description: "",
  permissionIds: [],
};

export default function PermissionSets() {
  const [permissionSets, setPermissionSets] = useState([]);
  const [modules, setModules] = useState([]);
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  // User Permission Assignment state
  const [selectedUserId, setSelectedUserId] = useState("");
  const [assignedPermissionSetIds, setAssignedPermissionSetIds] =
    useState([]);
  const [assignmentLoading, setAssignmentLoading] = useState(false);
  const [assignmentSaving, setAssignmentSaving] = useState(false);
  const [assignmentError, setAssignmentError] = useState("");
  const [assignmentSuccess, setAssignmentSuccess] = useState("");

  // Load Permission Sets, Modules and Users
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [setsData, modulesData, usersData] = await Promise.all([
        getPermissionSets(),
        getPermissionModules(),
        getUsers(),
      ]);

      setPermissionSets(
        Array.isArray(setsData)
          ? setsData
          : setsData?.permissionSets || setsData?.data || []
      );

      setModules(
        Array.isArray(modulesData)
          ? modulesData
          : modulesData?.modules || modulesData?.data || []
      );

      const userList = Array.isArray(usersData)
        ? usersData
        : usersData?.users || usersData?.data || [];

      setUsers(userList);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load Permission Sets or users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Load Permission Sets assigned to selected user
  const loadUserPermissionSets = async (userId) => {
    if (!userId) {
      setAssignedPermissionSetIds([]);
      return;
    }

    try {
      setAssignmentLoading(true);
      setAssignmentError("");
      setAssignmentSuccess("");

      const data = await getUserPermissionSets(userId);

      const assignedSets = Array.isArray(data)
        ? data
        : data?.permissionSets || data?.data || [];

      const ids = assignedSets
        .map((item) =>
          typeof item === "string"
            ? item
            : item.permissionSetId ||
              item.id ||
              item.permissionSet?.id
        )
        .filter(Boolean);

      setAssignedPermissionSetIds(ids);
    } catch (err) {
      setAssignedPermissionSetIds([]);
      setAssignmentError(
        err.response?.data?.message ||
          "Unable to load this user's Permission Sets."
      );
    } finally {
      setAssignmentLoading(false);
    }
  };

  // Handle user selection
  const handleUserChange = (event) => {
    const userId = event.target.value;
    setSelectedUserId(userId);
    loadUserPermissionSets(userId);
  };

  // Select or deselect a Permission Set
  const toggleAssignedSet = (permissionSetId) => {
    setAssignedPermissionSetIds((previous) =>
      previous.includes(permissionSetId)
        ? previous.filter((id) => id !== permissionSetId)
        : [...previous, permissionSetId]
    );
  };

  // Save user Permission Set assignments
  const handleAssignPermissionSets = async () => {
    if (!selectedUserId) {
      setAssignmentError("Please select a user.");
      return;
    }

    try {
      setAssignmentSaving(true);
      setAssignmentError("");
      setAssignmentSuccess("");

      await assignPermissionSetsToUser(
        selectedUserId,
        assignedPermissionSetIds
      );

      setAssignmentSuccess(
        "Permission Sets assigned successfully."
      );

      const setsData = await getPermissionSets();

      setPermissionSets(
        Array.isArray(setsData)
          ? setsData
          : setsData?.permissionSets || setsData?.data || []
      );
    } catch (err) {
      setAssignmentError(
        err.response?.data?.message ||
          "Unable to assign Permission Sets."
      );
    } finally {
      setAssignmentSaving(false);
    }
  };

  // Create Permission Set
  const openCreateDialog = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setDialogOpen(true);
  };

  // Edit Permission Set
  const openEditDialog = (permissionSet) => {
    setEditingId(permissionSet.id);

    setForm({
      name: permissionSet.name || "",
      description: permissionSet.description || "",
      permissionIds:
        permissionSet.permissions
          ?.map((item) => item.permissionId || item.permission?.id)
          .filter(Boolean) || [],
    });

    setError("");
    setSuccess("");
    setDialogOpen(true);
  };

  const closeDialog = () => {
    if (saving) return;

    setDialogOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  // Select or deselect an individual permission
  const togglePermission = (permissionId) => {
    setForm((previous) => {
      const selected = previous.permissionIds.includes(permissionId);

      return {
        ...previous,
        permissionIds: selected
          ? previous.permissionIds.filter((id) => id !== permissionId)
          : [...previous.permissionIds, permissionId],
      };
    });
  };

  // Select or deselect all permissions in a module
  const toggleModule = (module) => {
    const moduleIds = module.permissions.map(
      (permission) => permission.id
    );

    const allSelected = moduleIds.every((id) =>
      form.permissionIds.includes(id)
    );

    setForm((previous) => ({
      ...previous,
      permissionIds: allSelected
        ? previous.permissionIds.filter(
            (id) => !moduleIds.includes(id)
          )
        : [
            ...new Set([
              ...previous.permissionIds,
              ...moduleIds,
            ]),
          ],
    }));
  };

  // Save Permission Set
  const handleSave = async () => {
    if (!form.name.trim()) {
      setError("Please enter a Permission Set name.");
      return;
    }

    if (form.permissionIds.length === 0) {
      setError("Please select at least one permission.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        permissionIds: form.permissionIds,
      };

      if (editingId) {
        await updatePermissionSet(editingId, payload);
        setSuccess("Permission Set updated successfully.");
      } else {
        await createPermissionSet(payload);
        setSuccess("Permission Set created successfully.");
      }

      setDialogOpen(false);
      setEditingId(null);
      setForm(emptyForm);

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save Permission Set."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="50vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  const selectedUser = users.find(
    (user) => user.id === selectedUserId
  );

  const activePermissionSets = permissionSets.filter(
    (permissionSet) => permissionSet.active
  );

  return (
    <Box
      className="permission-sets-page"
      sx={{
        p: { xs: 1.5, md: 2.5 },
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f5f8fd 0%, #edf3fb 100%)",
        color: "#172b4d",
        "& .MuiTypography-root": {
          fontSize: "13px",
          lineHeight: 1.55,
        },
        "& .MuiTypography-h4": {
          fontSize: { xs: "21px", md: "25px" },
          fontWeight: 800,
          letterSpacing: "-0.6px",
          color: "#142b4d",
        },
        "& .MuiTypography-h5": {
          fontSize: "18px",
          fontWeight: 750,
          color: "#18365d",
        },
        "& .MuiTypography-h6": {
          fontSize: "15px",
          fontWeight: 700,
          color: "#18365d",
        },
        "& .MuiTypography-body2": {
          fontSize: "12px",
          lineHeight: 1.6,
        },
        "& .MuiTypography-caption": {
          fontSize: "11px",
        },
        "& .MuiPaper-root": {
          borderRadius: "14px",
          borderColor: "#e1e9f4",
          boxShadow: "0 3px 14px rgba(31, 56, 88, 0.045)",
          transition: "box-shadow 0.2s ease, border-color 0.2s ease",
        },
        "& .MuiPaper-root:hover": {
          boxShadow: "0 7px 22px rgba(31, 56, 88, 0.09)",
        },
        "& .MuiButton-root": {
          borderRadius: "9px",
          textTransform: "none",
          fontSize: "12px",
          fontWeight: 700,
          padding: "8px 16px",
          boxShadow: "none",
        },
        "& .MuiButton-contained": {
          background: "linear-gradient(135deg, #2463a8, #17477e)",
        },
        "& .MuiButton-contained:hover": {
          background: "linear-gradient(135deg, #174f91, #103965)",
          boxShadow: "0 5px 12px rgba(23, 71, 126, 0.2)",
        },
        "& .MuiChip-root": {
          borderRadius: "7px",
          fontSize: "11px",
          fontWeight: 650,
        },
        "& .MuiChip-label": {
          px: 1,
        },
        "& .MuiInputBase-root": {
          borderRadius: "9px",
          fontSize: "13px",
          backgroundColor: "#fff",
        },
        "& .MuiInputLabel-root, & .MuiMenuItem-root": {
          fontSize: "13px",
        },
        "& .MuiCheckbox-root": {
          padding: "6px",
        },
        "& .MuiDialog-paper": {
          borderRadius: "16px",
          boxShadow: "0 18px 55px rgba(20, 43, 77, 0.18)",
        },
        "& .MuiAlert-root": {
          borderRadius: "10px",
          fontSize: "12px",
        },
      }}
    >
      {/* PAGE HEADER */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={2}
        mb={3}
        sx={{
          p: { xs: 2, md: 2.5 },
          borderRadius: "16px",
          color: "#fff",
          background: "linear-gradient(120deg, #173b68 0%, #2463a8 58%, #4388c7 100%)",
          boxShadow: "0 10px 24px rgba(29, 76, 128, 0.16)",
          "& .MuiTypography-root": { color: "#fff" },
          "& .MuiTypography-root:last-of-type": { opacity: 0.82 },
          "& .MuiButton-root": {
            color: "#fff",
            backgroundColor: "#17477e",
            "&:hover": { backgroundColor: "#10365f" },
          },
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Permission Set Management
          </Typography>

          <Typography color="text.secondary" mt={0.5}>
            Create reusable permission collections and manage access.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={openCreateDialog}
        >
          Create Permission Set
        </Button>
      </Box>

      {error && !dialogOpen && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setSuccess("")}
        >
          {success}
        </Alert>
      )}

      {/* PERMISSION SET LIST */}
      <Grid container spacing={2}>
        {permissionSets.map((permissionSet) => (
          <Grid
            item
            xs={12}
            md={6}
            lg={4}
            key={permissionSet.id}
          >
            <Paper
              elevation={0}
              sx={{
                p: 2.25,
                height: "100%",
                border: "1px solid #e1e9f4",
                borderRadius: "14px",
                background: "rgba(255,255,255,0.96)",
                transition: "all 0.2s ease",
                "&:hover": {
                  transform: "translateY(-2px)",
                  boxShadow: "0 10px 24px rgba(31, 56, 88, 0.10)",
                  borderColor: "#9bbce0",
                },
              }}
            >
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="flex-start"
                gap={1}
              >
                <Box display="flex" gap={1.5}>
                  <SecurityRounded
                    color="primary"
                    sx={{ fontSize: 32 }}
                  />

                  <Box>
                    <Typography variant="h6" fontWeight={700}>
                      {permissionSet.name}
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      {permissionSet.description ||
                        "No description provided"}
                    </Typography>
                  </Box>
                </Box>

                <IconButton
                  color="primary"
                  onClick={() => openEditDialog(permissionSet)}
                  aria-label={`Edit ${permissionSet.name}`}
                >
                  <EditRounded />
                </IconButton>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                flexWrap="wrap"
                gap={1}
              >
                <Chip
                  size="small"
                  label={`${permissionSet.permissions?.length || 0} permissions`}
                  color="primary"
                  variant="outlined"
                />

                <Chip
                  size="small"
                  label={`${permissionSet._count?.users || 0} users assigned`}
                  variant="outlined"
                />

                <Chip
                  size="small"
                  label={permissionSet.active ? "Active" : "Inactive"}
                  color={permissionSet.active ? "success" : "default"}
                />
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {permissionSets.length === 0 && (
        <Paper
          elevation={0}
          sx={{
            p: 5,
            mt: 2,
            textAlign: "center",
            border: "1px dashed #CBD5E1",
            borderRadius: 3,
          }}
        >
          <SecurityRounded
            sx={{ fontSize: 48, color: "text.secondary" }}
          />

          <Typography variant="h6" mt={1}>
            No Permission Sets found
          </Typography>

          <Typography color="text.secondary" mb={2}>
            Create your first Permission Set to get started.
          </Typography>

          <Button
            variant="contained"
            onClick={openCreateDialog}
            sx={{
              color: "#fff",
              backgroundColor: "#17477e",
              "&:hover": { backgroundColor: "#10365f" },
            }}
          >
            Create Permission Set
          </Button>
        </Paper>
      )}

      {/* USER PERMISSION ASSIGNMENT */}
      <Paper
        elevation={0}
        sx={{
          mt: 3,
          p: { xs: 1.75, md: 2.5 },
          border: "1px solid #e1e9f4",
          borderRadius: "16px",
          background: "rgba(255,255,255,0.97)",
        }}
      >
        <Box display="flex" alignItems="center" gap={1.5} mb={1}>
          <AssignmentIndRounded color="primary" sx={{ fontSize: 32 }} />

          <Typography variant="h5" fontWeight={700}>
            User Permission Assignment
          </Typography>
        </Box>

        <Typography color="text.secondary" mb={3}>
          Manage user access by assigning one or more reusable Permission Sets.
        </Typography>

        {assignmentError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {assignmentError}
          </Alert>
        )}

        {assignmentSuccess && (
          <Alert
            severity="success"
            sx={{ mb: 2 }}
            onClose={() => setAssignmentSuccess("")}
          >
            {assignmentSuccess}
          </Alert>
        )}

        {/* SIDE-BY-SIDE LAYOUT */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "minmax(260px, 1fr) minmax(0, 2fr)",
            },
            gap: 3,
            alignItems: "stretch",
            width: "100%",
          }}
        >
          {/* LEFT PANEL - USER SELECTION */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              minWidth: 0,
              border: "1px solid #E2E8F0",
              borderRadius: 3,
              backgroundColor: "#F8FAFC",
            }}
          >
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <AssignmentIndRounded color="primary" />

              <Typography fontWeight={700} variant="h6">
                Select User
              </Typography>
            </Box>

            <Typography
              variant="body2"
              color="text.secondary"
              mb={2}
            >
              Choose the employee whose access you want to configure.
            </Typography>

            <FormControl fullWidth>
              <InputLabel id="permission-user-label">
                Select User
              </InputLabel>

              <Select
                labelId="permission-user-label"
                value={selectedUserId}
                label="Select User"
                onChange={handleUserChange}
              >
                {users.map((user) => (
                  <MenuItem key={user.id} value={user.id}>
                    {user.name} ({user.email})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {users.length === 0 && (
              <Alert severity="info" sx={{ mt: 2 }}>
                No users available.
              </Alert>
            )}

            {selectedUser && (
              <Box
                sx={{
                  mt: 3,
                  p: 2,
                  borderRadius: 2,
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #E2E8F0",
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  fontWeight={700}
                >
                  SELECTED USER
                </Typography>

                <Typography fontWeight={700} mt={1}>
                  {selectedUser.name}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  {selectedUser.email}
                </Typography>

                <Chip
                  size="small"
                  sx={{ mt: 1.5 }}
                  label={selectedUser.role?.name || "No role"}
                  color="primary"
                  variant="outlined"
                />
              </Box>
            )}

            {!selectedUser && (
              <Box
                sx={{
                  mt: 3,
                  p: 3,
                  textAlign: "center",
                  border: "1px dashed #CBD5E1",
                  borderRadius: 2,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Select a user to view and manage their permissions.
                </Typography>
              </Box>
            )}
          </Paper>

          {/* RIGHT PANEL - PERMISSION SET ASSIGNMENT */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              minWidth: 0,
              border: "1px solid #E2E8F0",
              borderRadius: 3,
            }}
          >
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              flexWrap="wrap"
              gap={1}
              mb={2}
            >
              <Box display="flex" alignItems="center" gap={1}>
                <SecurityRounded color="primary" />

                <Typography variant="h6" fontWeight={700}>
                  Assign Permission Sets
                </Typography>
              </Box>

              <Chip
                size="small"
                color="primary"
                variant="outlined"
                label={`${assignedPermissionSetIds.length} selected`}
              />
            </Box>

            <Typography
              variant="body2"
              color="text.secondary"
              mb={2}
            >
              Select the Permission Sets this user should receive.
              Permissions from all selected sets will be combined.
            </Typography>

            {!selectedUserId ? (
              <Box
                sx={{
                  minHeight: 220,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  textAlign: "center",
                  border: "1px dashed #CBD5E1",
                  borderRadius: 2,
                  p: 3,
                }}
              >
                <SecurityRounded
                  sx={{ fontSize: 42, color: "text.disabled", mb: 1 }}
                />

                <Typography fontWeight={600}>
                  No user selected
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  Select a user from the left panel to manage their access.
                </Typography>
              </Box>
            ) : assignmentLoading ? (
              <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                minHeight={220}
              >
                <CircularProgress />
              </Box>
            ) : (
              <>
                <Box
                  sx={{
                    maxHeight: 350,
                    overflowY: "auto",
                    pr: 1,
                  }}
                >
                  {activePermissionSets.map((permissionSet) => {
                    const selected = assignedPermissionSetIds.includes(
                      permissionSet.id
                    );

                    return (
                      <Paper
                        key={permissionSet.id}
                        elevation={0}
                        sx={{
                          p: 2,
                          mb: 1.5,
                          border: selected
                            ? "1px solid #1976D2"
                            : "1px solid #E2E8F0",
                          borderRadius: 2,
                          backgroundColor: selected
                            ? "#F0F7FF"
                            : "#FFFFFF",
                          transition: "all 0.2s ease",
                        }}
                      >
                        <FormControlLabel
                          sx={{
                            width: "100%",
                            m: 0,
                            alignItems: "flex-start",
                          }}
                          control={
                            <Checkbox
                              checked={selected}
                              onChange={() =>
                                toggleAssignedSet(permissionSet.id)
                              }
                            />
                          }
                          label={
                            <Box sx={{ py: 0.5 }}>
                              <Typography fontWeight={700}>
                                {permissionSet.name}
                              </Typography>

                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
                                {permissionSet.description ||
                                  "No description provided"}
                              </Typography>

                              <Chip
                                size="small"
                                variant="outlined"
                                sx={{ mt: 1 }}
                                label={`${
                                  permissionSet.permissions?.length || 0
                                } permissions`}
                              />
                            </Box>
                          }
                        />
                      </Paper>
                    );
                  })}

                  {activePermissionSets.length === 0 && (
                    <Alert severity="info">
                      No active Permission Sets available. Create a Permission Set first.
                    </Alert>
                  )}
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  flexWrap="wrap"
                  gap={2}
                >
                  <Typography variant="body2" color="text.secondary">
                    Changes are applied when you save.
                  </Typography>

                  <Button
                    variant="contained"
                    onClick={handleAssignPermissionSets}
                    disabled={assignmentSaving || assignmentLoading}
                    startIcon={
                      assignmentSaving ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <SecurityRounded />
                      )
                    }
                  >
                    {assignmentSaving
                      ? "Saving..."
                      : "Save User Permissions"}
                  </Button>
                </Box>
              </>
            )}
          </Paper>
        </Box>
      </Paper>

      {/* CREATE / EDIT PERMISSION SET DIALOG */}
      <Dialog
        open={dialogOpen}
        onClose={closeDialog}
        fullWidth
        maxWidth="md"
        sx={{
          "& .MuiDialog-paper": {
            borderRadius: "16px",
            boxShadow: "0 18px 55px rgba(20, 43, 77, 0.18)",
          },
          "& .MuiDialogTitle-root": {
            fontSize: "18px",
            fontWeight: 800,
            color: "#18365d",
            px: 3,
            py: 2.25,
          },
          "& .MuiDialogContent-root": {
            px: { xs: 2, md: 3 },
            py: 2,
          },
          "& .MuiDialogActions-root": {
            px: 3,
            py: 2,
            backgroundColor: "#f8fafd",
          },
        }}
      >
        <DialogTitle>
          {editingId
            ? "Edit Permission Set"
            : "Create Permission Set"}
        </DialogTitle>

        <DialogContent dividers>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <TextField
            fullWidth
            label="Permission Set Name"
            value={form.name}
            onChange={(event) =>
              setForm((previous) => ({
                ...previous,
                name: event.target.value,
              }))
            }
            margin="normal"
            required
          />

          <TextField
            fullWidth
            label="Description"
            value={form.description}
            onChange={(event) =>
              setForm((previous) => ({
                ...previous,
                description: event.target.value,
              }))
            }
            margin="normal"
            multiline
            minRows={2}
          />

          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            flexWrap="wrap"
            gap={1}
            mt={3}
            mb={2}
          >
            <Typography variant="h6" fontWeight={700}>
              Select Permissions
            </Typography>

            <Chip
              color="primary"
              label={`${form.permissionIds.length} selected`}
            />
          </Box>

          {modules.map((module) => {
            const selectedCount = module.permissions.filter(
              (permission) =>
                form.permissionIds.includes(permission.id)
            ).length;

            const allSelected =
              module.permissions.length > 0 &&
              selectedCount === module.permissions.length;

            return (
              <Paper
                key={module.id}
                variant="outlined"
                sx={{ p: 2, mb: 2, borderRadius: 2 }}
              >
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  flexWrap="wrap"
                  gap={1}
                >
                  <Box>
                    <Typography fontWeight={700}>
                      {module.name}
                    </Typography>

                    {module.description && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        {module.description}
                      </Typography>
                    )}
                  </Box>

                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={allSelected}
                        indeterminate={
                          selectedCount > 0 && !allSelected
                        }
                        onChange={() => toggleModule(module)}
                      />
                    }
                    label="Select all"
                  />
                </Box>

                <Divider sx={{ my: 1 }} />

                <Grid container spacing={1}>
                  {module.permissions.map((permission) => (
                    <Grid
                      item
                      xs={12}
                      sm={6}
                      md={4}
                      key={permission.id}
                    >
                      <FormControlLabel
                        control={
                          <Checkbox
                            size="small"
                            checked={form.permissionIds.includes(
                              permission.id
                            )}
                            onChange={() =>
                              togglePermission(permission.id)
                            }
                          />
                        }
                        label={
                          <Box>
                            <Typography variant="body2">
                              {permission.name}
                            </Typography>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {permission.description ||
                                permission.key ||
                                ""}
                            </Typography>
                          </Box>
                        }
                      />
                    </Grid>
                  ))}
                </Grid>
              </Paper>
            );
          })}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button onClick={closeDialog} disabled={saving}>
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Save Changes"
                : "Create Permission Set"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
