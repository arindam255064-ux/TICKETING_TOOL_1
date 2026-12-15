
import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CloseIcon from "@mui/icons-material/Close";
import RefreshIcon from "@mui/icons-material/Refresh";
import { toast } from "react-toastify";
import Can from "../../components/permissions/Can";
import {
  getPermissions,
  getPermissionDetails,
  createPermission,
  updatePermission,
  deactivatePermission,
} from "../../api/permission.api";

export default function Permissions() {
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [permissionName, setPermissionName] = useState("");
  const [permissionDescription, setPermissionDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingPermission, setEditingPermission] = useState(null);
  const loadPermissions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPermissions();

setPermissions(Array.isArray(response) ? response : []);
    } catch (err) {
      console.error("Failed to load permissions:", err);
      setError(
        err.response?.data?.message || "Failed to load permissions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPermissions();
  }, []);

  const handleCreatePermission = async () => {
  if (!permissionName.trim()) {
    toast.error("Permission name is required");
    return;
  }

  try {
    setSaving(true);

    await createPermission({
      name: permissionName.trim(),
      description: permissionDescription.trim() || null,
    });

    toast.success("Permission created successfully");

    setOpenDialog(false);
    setPermissionName("");
    setPermissionDescription("");

    await loadPermissions();
  } catch (err) {
    toast.error(
      err.response?.data?.message || "Failed to create permission"
    );
  } finally {
    setSaving(false);
  }
};

const handleEditPermission = async () => {
  if (!permissionName.trim()) {
    toast.error("Permission name is required");
    return;
  }

  try {
    setSaving(true);

    await updatePermission(editingPermission.id, {
      name: permissionName.trim(),
      description: permissionDescription.trim() || null,
    });

    toast.success("Permission updated successfully");

    setOpenDialog(false);
    setEditingPermission(null);
    setPermissionName("");
    setPermissionDescription("");

    await loadPermissions();
  } catch (err) {
    toast.error(
      err.response?.data?.message || "Failed to update permission"
    );
  } finally {
    setSaving(false);
  }
};

  const handleDeactivate = async (permission) => {
    if (
      !window.confirm(
        `Are you sure you want to deactivate "${permission.name}"?`
      )
    ) {
      return;
    }

    try {
      await deactivatePermission(permission.id);
      toast.success("Permission deactivated successfully");
      loadPermissions();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to deactivate permission"
      );
    }
  };

  return (
    <Box p={3}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
      >
        <Typography variant="h5" fontWeight="bold">
          Permissions Management
        </Typography>

        <Can permission="permission.create">
        <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpenDialog(true)}
        >
            Create Permission
        </Button>
        </Can>

        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={loadPermissions}
        >
          Refresh
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>Permission Name</strong></TableCell>
              <TableCell><strong>Description</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  <CircularProgress size={28} />
                </TableCell>
              </TableRow>
            ) : permissions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  No permissions found.
                </TableCell>
              </TableRow>
            ) : (
              permissions.map((permission) => (
                <TableRow key={permission.id}>
                  <TableCell>{permission.name}</TableCell>
                  <TableCell>
                    {permission.description || "-"}
                  </TableCell>
                  <TableCell>
                    {permission.active ? "Active" : "Inactive"}
                  </TableCell>
                  <TableCell>
                    <Can permission="permission.update">
                    <Tooltip title="Edit permission">
                        <IconButton
                        sx={{ color: "#fff" }}
                        onClick={() => {
                            setEditingPermission(permission);
                            setPermissionName(permission.name);
                            setPermissionDescription(permission.description || "");
                            setOpenDialog(true);
                        }}
                        >
                        <EditIcon />
                        </IconButton>
                    </Tooltip>
                    </Can>
                    <Can permission="permission.deactivate">
                    <Tooltip title="Deactivate permission">
                        <span>
                        <Button
                            size="small"
                            color="error"
                            disabled={!permission.active}
                            onClick={() => handleDeactivate(permission)}
                        >
                            Deactivate
                        </Button>
                        </span>
                    </Tooltip>
                    </Can>

                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <Dialog
  open={openDialog}
  onClose={() => setOpenDialog(false)}
  fullWidth
  maxWidth="sm"
>
  <DialogTitle>
  {editingPermission ? "Edit Permission" : "Create Permission"}
</DialogTitle>

  <DialogContent>
    <TextField
      fullWidth
      margin="normal"
      label="Permission Name"
      placeholder="Example: ticket.create"
      value={permissionName}
      onChange={(e) => setPermissionName(e.target.value)}
      required
    />

    <TextField
      fullWidth
      margin="normal"
      label="Description"
      multiline
      rows={3}
      value={permissionDescription}
      onChange={(e) => setPermissionDescription(e.target.value)}
    />
  </DialogContent>

  <DialogActions>
    <Button onClick={() => setOpenDialog(false)}>
      Cancel
    </Button>

    <Button
  variant="contained"
  onClick={
    editingPermission
      ? handleEditPermission
      : handleCreatePermission
  }
  disabled={saving || !permissionName.trim()}
>
  {saving
    ? "Saving..."
    : editingPermission
      ? "Update"
      : "Create"}
</Button>
  </DialogActions>
</Dialog>
    </Box>
  );
}
