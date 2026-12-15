
import { useState, useEffect } from "react";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Typography,
} from "@mui/material";

import toast from "react-hot-toast";

import { updateTicketStatus } from "../../api/ticket.api";

const statuses = [
  "OPEN",
  "ASSIGNED",
  "IN_PROGRESS",
  "ON_HOLD",
  "RESOLVED",
  "CLOSED",
  "CANCELLED",
];

export default function ChangeStatusDialog({
  open,
  onClose,
  ticketId,
  currentStatus,
  onUpdated,
}) {
  const [status, setStatus] = useState(currentStatus || "");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setStatus(currentStatus || "");
      setReason("");
    }
  }, [open, currentStatus]);

  const reasonRequired =
    status === "ON_HOLD" || status === "CANCELLED";

  async function handleSubmit() {
    if (!status) {
      toast.error("Please select a status");
      return;
    }

    if (status === currentStatus) {
      toast.error("Please select a different status");
      return;
    }

    if (reasonRequired && !reason.trim()) {
      toast.error("Please provide a reason for this status change");
      return;
    }

    try {
      setSubmitting(true);

      await updateTicketStatus(ticketId, {
        status,
        reason: reason.trim(),
      });

      toast.success("Status updated successfully");

      await onUpdated();
      onClose();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        "Unable to update status"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={submitting ? undefined : onClose}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>
        Update Ticket Status
      </DialogTitle>

      <DialogContent>
        <TextField
          select
          fullWidth
          sx={{ mt: 2 }}
          label="Select Status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {statuses.map((item) => (
            <MenuItem key={item} value={item}>
              {item.replace(/_/g, " ")}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          fullWidth
          multiline
          minRows={3}
          maxRows={6}
          sx={{ mt: 2 }}
          label={
            reasonRequired
              ? "Reason (Required)"
              : "Remarks (Optional)"
          }
          placeholder={
            status === "ON_HOLD"
              ? "Explain why this ticket is being put on hold..."
              : status === "CANCELLED"
              ? "Explain why this ticket is being cancelled..."
              : "Add details about this status change..."
          }
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          required={reasonRequired}
          inputProps={{ maxLength: 1000 }}
          helperText={
            reasonRequired
              ? "A reason is mandatory for this status."
              : "You can optionally provide additional information."
          }
        />

        <Typography
          variant="caption"
          color="text.secondary"
          display="block"
          textAlign="right"
        >
          {reason.length}/1000 characters
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={onClose}
          disabled={submitting}
        >
          Cancel
        </Button>

        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={
            submitting ||
            !status ||
            status === currentStatus ||
            (reasonRequired && !reason.trim())
          }
        >
          {submitting ? "Updating..." : "Update Status"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
