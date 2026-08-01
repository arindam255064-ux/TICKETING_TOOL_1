import {
  Paper,
  Typography,
  Button,
  Stack,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";

export default function QuickActions() {

  return (

    <Paper className="dashboard-card" sx={{ p:3,height:"100%" }}>

      <Typography
        variant="h6"
        mb={3}
      >
        Quick Actions
      </Typography>

      <Stack spacing={2}>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          fullWidth
        >
          Create Ticket
        </Button>

        <Button
          variant="outlined"
          fullWidth
        >
          View Tickets
        </Button>

        <Button
          variant="outlined"
          fullWidth
        >
          Reports
        </Button>

      </Stack>

    </Paper>

  );

}