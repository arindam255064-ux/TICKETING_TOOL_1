
import { useState, useEffect } from "react";
import toast from "react-hot-toast";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  TextField,
  Button,
  MenuItem,
  Typography,
} from "@mui/material";

import { getTeams } from "../../api/lookup.api";

import {
  createTicket,
  uploadAttachments,
} from "../../api/ticket.api";

export default function TicketDialog({
  open,
  onClose,
  onSave,
}) {
  const [teams, setTeams] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);

  const [form, setForm] = useState({
    title: "",
    description: "",
    serverDetails: "",
    applicationName: "",
    applicationOwner: "",
    priority: "MEDIUM",
    category: "",
    teamId: "",
  });

  // LOAD TEAMS AND RESET FORM

  useEffect(() => {
    if (!open) return;

    loadTeams();

    setForm({
      title: "",
      description: "",
      serverDetails: "",
      applicationName: "",
      applicationOwner: "",
      priority: "MEDIUM",
      category: "",
      teamId: "",
    });

    setSelectedFiles([]);
  }, [open]);

  async function loadTeams() {
    try {
      const data = await getTeams();
      setTeams(data);
    } catch (err) {
      console.error(err);
      toast.error("Unable to load teams");
    }
  }

  // FORM CHANGE HANDLER

  function handleChange(e) {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  }

  // FILE SELECTION

  function handleFileChange(e) {
    const files = Array.from(e.target.files || []);

    if (files.length > 5) {
      toast.error("You can upload a maximum of 5 files.");
      e.target.value = "";
      return;
    }

    const allowedExtensions = /\.(jpg|jpeg|png|pdf|doc|docx)$/i;

    if (files.some((file) => !allowedExtensions.test(file.name))) {
      toast.error(
        "Only JPG, JPEG, PNG, PDF, DOC and DOCX files are allowed."
      );
      e.target.value = "";
      return;
    }

    const maxSize = 10 * 1024 * 1024;

    if (files.some((file) => file.size > maxSize)) {
      toast.error("Each file must be 10 MB or smaller.");
      e.target.value = "";
      return;
    }

    setSelectedFiles(files);

    // Allow selecting the same file again after removal
    e.target.value = "";
  }

  function removeFile(index) {
    setSelectedFiles((prev) =>
      prev.filter((_, i) => i !== index)
    );
  }

  // SUBMIT TICKET

  async function handleSubmit() {
    if (!form.title.trim()) {
      return toast.error("Ticket title is required");
    }

    if (!form.applicationName.trim()) {
      return toast.error("Application Name is required");
    }

    if (!form.applicationOwner.trim()) {
      return toast.error("Application Owner is required");
    }

    if (!form.teamId) {
      return toast.error("Please select a Concerned Team");
    }

    if (!form.priority) {
      return toast.error("Please select a Priority");
    }

    if (!form.category) {
      return toast.error("Please select a Category");
    }

    try {
      // Create ticket first
      const createdTicket = await createTicket(form);

      // Upload attachments against the new ticket
      if (selectedFiles.length > 0) {
        try {
          await uploadAttachments(
            createdTicket.id,
            selectedFiles
          );
        } catch (uploadError) {
          console.error(uploadError);

          toast.error(
            `Ticket ${createdTicket.ticketNumber} was created, but attachment upload failed.`
          );

          if (onSave) {
            await onSave();
          }

          setSelectedFiles([]);
          onClose();
          return;
        }
      }

      toast.success("Ticket created successfully");

      setSelectedFiles([]);

      if (onSave) {
        await onSave();
      }

      onClose();

    } catch (err) {
      console.error(err);

      toast.error(
        err.response?.data?.message ||
        "Unable to create ticket"
      );
    }
  }

  // UI

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{
        sx: {
          borderRadius: 4,
        },
      }}
    >
      <DialogTitle>
        Create Ticket
      </DialogTitle>

      <DialogContent>
        <Grid
          container
          spacing={3}
          sx={{ mt: 1 }}
        >
          {/* TITLE */}
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              required
              label="Ticket Title"
              name="title"
              value={form.title}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* SERVER DETAILS - OPTIONAL */}
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="Server Details"
              name="serverDetails"
              value={form.serverDetails}
              onChange={handleChange}
              placeholder="Hostname, IP address, environment, server location, etc."
              multiline
              minRows={1}
              maxRows={4}
              InputLabelProps={{ shrink: true }}
              sx={{
                "& .MuiInputBase-root": {
                  alignItems: "flex-start",
                },
                "& textarea": {
                  resize: "both",
                  overflow: "auto",
                },
              }}
            />
          </Grid>

          {/* APPLICATION NAME - REQUIRED */}
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              required
              label="Application Name"
              name="applicationName"
              value={form.applicationName}
              onChange={handleChange}
              placeholder="Enter application name"
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* APPLICATION OWNER - REQUIRED */}
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              required
              label="Application Owner"
              name="applicationOwner"
              value={form.applicationOwner}
              onChange={handleChange}
              placeholder="Enter application owner"
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* DESCRIPTION - OPTIONAL */}
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="Description"
              name="description"
              value={form.description}
              onChange={handleChange}
              multiline
              minRows={2}
              maxRows={5}
              InputLabelProps={{ shrink: true }}
              sx={{
                "& .MuiInputBase-root": {
                  alignItems: "flex-start",
                },
                "& textarea": {
                  resize: "both",
                  overflow: "auto",
                },
              }}
            />
          </Grid>

          {/* CATEGORY - REQUIRED */}
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              select
              fullWidth
              required
              label="Category"
              name="category"
              value={form.category}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
            >
              <MenuItem value="">Select Category</MenuItem>
              <MenuItem value="SOFTWARE">Software</MenuItem>
              <MenuItem value="HARDWARE">Hardware</MenuItem>
              <MenuItem value="NETWORK">Network</MenuItem>
              <MenuItem value="DATABASE">Database</MenuItem>
              <MenuItem value="ACCESS">Access Request</MenuItem>
            </TextField>
          </Grid>

          {/* PRIORITY - REQUIRED */}
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              select
              fullWidth
              required
              label="Priority"
              name="priority"
              value={form.priority}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
            >
              <MenuItem value="LOW">Low</MenuItem>
              <MenuItem value="MEDIUM">Medium</MenuItem>
              <MenuItem value="HIGH">High</MenuItem>
              <MenuItem value="CRITICAL">Critical</MenuItem>
            </TextField>
          </Grid>

          {/* CONCERNED TEAM - REQUIRED */}
          <Grid size={{ xs: 12 }}>
            <TextField
              select
              fullWidth
              required
              label="Concerned Team"
              name="teamId"
              value={form.teamId}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
            >
              <MenuItem value="">Select Team</MenuItem>

              {teams.map((team) => (
                <MenuItem
                  key={team.id}
                  value={team.id}
                >
                  {team.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* ATTACHMENTS */}
          <Grid size={{ xs: 12 }}>
            <Typography fontWeight={600} mb={1}>
              Attachments
            </Typography>

            <Button
              variant="outlined"
              component="label"
            >
              Choose Files

              <input
                hidden
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                onChange={handleFileChange}
              />
            </Button>

            <Typography
              variant="caption"
              color="text.secondary"
              ml={2}
            >
              JPG, JPEG, PNG, PDF, DOC, DOCX |
              Maximum 5 files, 10 MB each
            </Typography>

            {selectedFiles.map((file, index) => (
              <Grid
                container
                alignItems="center"
                key={`${file.name}-${index}`}
                sx={{ mt: 1 }}
              >
                <Grid size={{ xs: 9 }}>
                  <Typography variant="body2">
                    {file.name}
                  </Typography>
                </Grid>

                <Grid size={{ xs: 3 }}>
                  <Button
                    color="error"
                    size="small"
                    onClick={() => removeFile(index)}
                  >
                    Remove
                  </Button>
                </Grid>
              </Grid>
            ))}
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          pb: 3,
          pt: 2,
        }}
      >
        <Button onClick={onClose}>
          Cancel
        </Button>

        <Button
          variant="contained"
          onClick={handleSubmit}
        >
          Create Ticket
        </Button>
      </DialogActions>
    </Dialog>
  );
}
