import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
} from "@mui/material";

export default function ConfirmDialog({
  open,
  title,
  message,
  onCancel,
  onConfirm,
}) {

  console.log("Dialog Open =", open);

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>
        {title}
      </DialogTitle>

      <DialogContent>

        <Typography>
          {message}
        </Typography>

      </DialogContent>

      <DialogActions>

        <Button onClick={onCancel}>
          Cancel
        </Button>

        <Button
          color="error"
          variant="contained"
          onClick={() => {

            console.log("Deactivate Button Clicked");

            onConfirm();

          }}
        >
          Deactivate
        </Button>

      </DialogActions>

    </Dialog>
  );
}