
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Tooltip,
} from "@mui/material";

import {
  AddRounded,
  RefreshRounded,
  SearchRounded,
  LockRounded,
  VisibilityRounded,
  AssignmentRounded,
} from "@mui/icons-material";

import {
  getGrievances,
  createGrievance,
} from "../../api/grievance.api";

const CATEGORIES = [
  { value: "ACCESS_PERMISSION", label: "Access / Permission" },
  { value: "ROLE_TEAM", label: "Role / Team" },
  { value: "PROFILE_CORRECTION", label: "Profile Correction" },
  { value: "PORTAL_TECHNICAL", label: "Portal Technical Issue" },
  { value: "WORKPLACE_CONCERN", label: "Workplace Concern" },
  { value: "OTHER", label: "Other" },
];

const STATUSES = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
  "CLOSED",
];

const STATUS_COLORS = {
  SUBMITTED: "info",
  UNDER_REVIEW: "warning",
  IN_PROGRESS: "primary",
  RESOLVED: "success",
  REJECTED: "error",
  CLOSED: "default",
};

function formatStatus(status = "") {
  return status.replaceAll("_", " ");
}

function formatCategory(category) {
  return (
    CATEGORIES.find((item) => item.value === category)?.label ||
    category ||
    "—"
  );
}

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusChip({ status }) {
  return (
    <Chip
      size="small"
      label={formatStatus(status)}
      color={STATUS_COLORS[status] || "default"}
      sx={{
        fontWeight: 700,
        borderRadius: 1.5,
      }}
    />
  );
}

export default function Grievances() {
  const user = useSelector((state) => state.auth.user);

  const roleName =
    typeof user?.role === "string"
      ? user.role
      : user?.role?.name;

  const isAdmin = ["ADMIN", "SUPER_ADMIN"].includes(roleName);

  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [dialogOpen, setDialogOpen] = useState(false);

  const [form, setForm] = useState({
    subject: "",
    category: "",
    description: "",
    isConfidential: false,
  });

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const showMessage = (message, severity = "success") => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  const loadGrievances = async () => {
    try {
      setLoading(true);

      const response = await getGrievances();

      setGrievances(
        Array.isArray(response)
          ? response
          : response?.grievances || []
      );
    } catch (error) {
      console.error("Failed to load grievances:", error);

      showMessage(
        error.response?.data?.message ||
          "Unable to load grievances",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGrievances();
  }, []);

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm({
      subject: "",
      category: "",
      description: "",
      isConfidential: false,
    });
  };

  const handleSubmit = async () => {
    if (
      !form.subject.trim() ||
      !form.category ||
      !form.description.trim()
    ) {
      showMessage(
        "Please complete all required fields",
        "warning"
      );
      return;
    }

    try {
      setSubmitting(true);

      await createGrievance({
        subject: form.subject.trim(),
        category: form.category,
        description: form.description.trim(),
        isConfidential: form.isConfidential,
      });

      setDialogOpen(false);
      resetForm();

      showMessage("Grievance submitted successfully");

      await loadGrievances();
    } catch (error) {
      console.error("Grievance submission failed:", error);

      showMessage(
        error.response?.data?.message ||
          "Unable to submit grievance",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const filteredGrievances = useMemo(() => {
    return grievances.filter((item) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        item.status === statusFilter;

      const keyword = search.trim().toLowerCase();

      const matchesSearch =
        !keyword ||
        item.referenceNumber?.toLowerCase().includes(keyword) ||
        item.subject?.toLowerCase().includes(keyword) ||
        item.description?.toLowerCase().includes(keyword) ||
        item.createdBy?.name?.toLowerCase().includes(keyword);

      return matchesStatus && matchesSearch;
    });
  }, [grievances, search, statusFilter]);

  const counts = useMemo(() => ({
    total: grievances.length,
    open: grievances.filter(
      (item) =>
        !["RESOLVED", "REJECTED", "CLOSED"].includes(item.status)
    ).length,
    resolved: grievances.filter(
      (item) => item.status === "RESOLVED"
    ).length,
  }), [grievances]);

  return (
    <Box>
      {/* Page Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", sm: "center" }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Grievance Center
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {isAdmin
              ? "Review and manage employee grievances"
              : "Submit and track your grievances"}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Tooltip title="Refresh">
            <IconButton
              onClick={loadGrievances}
              disabled={loading}
              sx={{
                border: "1px solid #DCE3ED",
                borderRadius: 2,
              }}
            >
              <RefreshRounded />
            </IconButton>
          </Tooltip>

          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() => setDialogOpen(true)}
          >
            Submit Grievance
          </Button>
        </Stack>
      </Stack>

      {/* Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <Card elevation={0} sx={{ border: "1px solid #E5EAF1" }}>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                Total Grievances
              </Typography>
              <Typography variant="h4" fontWeight={800} sx={{ mt: 1 }}>
                {counts.total}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card elevation={0} sx={{ border: "1px solid #E5EAF1" }}>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                Open Grievances
              </Typography>
              <Typography variant="h4" fontWeight={800} color="warning.main" sx={{ mt: 1 }}>
                {counts.open}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card elevation={0} sx={{ border: "1px solid #E5EAF1" }}>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                Resolved Grievances
              </Typography>
              <Typography variant="h4" fontWeight={800} color="success.main" sx={{ mt: 1 }}>
                {counts.resolved}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Grievance List */}
      <Card elevation={0} sx={{ border: "1px solid #E5EAF1" }}>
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
            <Typography variant="h6" fontWeight={800}>
              {isAdmin ? "All Grievances" : "My Grievances"}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              {filteredGrievances.length} record(s) found
            </Typography>
          </Box>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
          >
            <TextField
              size="small"
              placeholder="Search grievances..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              InputProps={{
                startAdornment: (
                  <SearchRounded
                    sx={{ mr: 1, color: "text.secondary" }}
                  />
                ),
              }}
            />

            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>Status</InputLabel>

              <Select
                value={statusFilter}
                label="Status"
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
              >
                <MenuItem value="ALL">All Statuses</MenuItem>

                {STATUSES.map((status) => (
                  <MenuItem key={status} value={status}>
                    {formatStatus(status)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </Box>

        <Divider />

        {loading ? (
          <Box sx={{ py: 8, textAlign: "center" }}>
            <CircularProgress />
            <Typography color="text.secondary" sx={{ mt: 2 }}>
              Loading grievances...
            </Typography>
          </Box>
        ) : filteredGrievances.length === 0 ? (
          <Box sx={{ py: 8, textAlign: "center" }}>
            <AssignmentRounded
              sx={{ fontSize: 48, color: "text.disabled" }}
            />

            <Typography fontWeight={700} sx={{ mt: 1 }}>
              No grievances found
            </Typography>

            <Typography color="text.secondary" variant="body2">
              Submit a grievance or adjust your search filters.
            </Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#F8FAFC" }}>
                  <TableCell><b>Reference</b></TableCell>
                  <TableCell><b>Subject</b></TableCell>
                  {isAdmin && (
                    <TableCell><b>Submitted By</b></TableCell>
                  )}
                  <TableCell><b>Category</b></TableCell>
                  <TableCell><b>Date</b></TableCell>
                  <TableCell><b>Status</b></TableCell>
                  <TableCell><b>Confidential</b></TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {filteredGrievances.map((item) => (
                  <TableRow
                    key={item.id}
                    hover
                  >
                    <TableCell>
                      <Typography
                        fontWeight={700}
                        color="primary.main"
                        variant="body2"
                      >
                        {item.referenceNumber}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography fontWeight={600}>
                        {item.subject}
                      </Typography>
                    </TableCell>

                    {isAdmin && (
                      <TableCell>
                        {item.createdBy?.name || "—"}
                      </TableCell>
                    )}

                    <TableCell>
                      {formatCategory(item.category)}
                    </TableCell>

                    <TableCell>
                      {formatDate(item.createdAt)}
                    </TableCell>

                    <TableCell>
                      <StatusChip status={item.status} />
                    </TableCell>

                    <TableCell>
                      {item.isConfidential ? (
                        <Chip
                          size="small"
                          icon={<LockRounded />}
                          label="Yes"
                          color="warning"
                          variant="outlined"
                        />
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          No
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      {/* Submit Grievance Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => {
          if (!submitting) {
            setDialogOpen(false);
            resetForm();
          }
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle fontWeight={800}>
          Submit a Grievance
        </DialogTitle>

        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField
              label="Subject"
              name="subject"
              value={form.subject}
              onChange={handleFormChange}
              fullWidth
              required
              inputProps={{ maxLength: 150 }}
            />

            <FormControl fullWidth required>
              <InputLabel>Category</InputLabel>

              <Select
                name="category"
                value={form.category}
                label="Category"
                onChange={handleFormChange}
              >
                {CATEGORIES.map((category) => (
                  <MenuItem
                    key={category.value}
                    value={category.value}
                  >
                    {category.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Description"
              name="description"
              value={form.description}
              onChange={handleFormChange}
              fullWidth
              required
              multiline
              minRows={4}
              inputProps={{ maxLength: 5000 }}
              helperText={`${form.description.length}/5000 characters`}
            />

            <Box
              sx={{
                p: 2,
                border: "1px solid #E5EAF1",
                borderRadius: 2,
                bgcolor: "#FAFBFD",
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1}>
                <LockRounded color="action" />

                <Box>
                  <Typography fontWeight={700}>
                    Mark as confidential
                  </Typography>

                  <Typography variant="body2" color="text.secondary">
                    Confidential grievances are still visible to Admins
                    and Super Admins under the portal access policy.
                  </Typography>
                </Box>
              </Stack>

              <FormControl fullWidth size="small" sx={{ mt: 1.5 }}>
                <Select
                  value={form.isConfidential ? "YES" : "NO"}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      isConfidential: event.target.value === "YES",
                    }))
                  }
                >
                  <MenuItem value="NO">No</MenuItem>
                  <MenuItem value="YES">Yes, mark confidential</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => {
              setDialogOpen(false);
              resetForm();
            }}
            disabled={submitting}
            color="inherit"
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={submitting}
            startIcon={
              submitting ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <AddRounded />
              )
            }
          >
            {submitting ? "Submitting..." : "Submit Grievance"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() =>
          setSnackbar((previous) => ({
            ...previous,
            open: false,
          }))
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() =>
            setSnackbar((previous) => ({
              ...previous,
              open: false,
            }))
          }
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
