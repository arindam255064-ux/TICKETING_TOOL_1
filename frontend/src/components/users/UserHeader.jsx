import {
  Paper,
  Box,
  Typography,
  Button,
} from "@mui/material";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";

export default function UserHeader({
  onCreate,
}) {
  return (

    <Paper
      elevation={0}
      sx={{
        p: 4,
        mb: 3,
        borderRadius: 4,
        border: "1px solid #E2E8F0",
        background:
          "linear-gradient(135deg,#FFFFFF 0%,#F8FAFC 100%)",
      }}
    >

      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >

        {/* Left */}

        <Box
          display="flex"
          alignItems="center"
          gap={2}
        >

          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: "16px",
              bgcolor: "#E8F1FD",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <PeopleAltRoundedIcon
              sx={{
                color: "#005BAC",
                fontSize: 34,
              }}
            />
          </Box>

          <Box>

            <Typography
              variant="h4"
              fontWeight={700}
            >
              Users
            </Typography>

            <Typography
              color="text.secondary"
            >
              Create, update and manage
              application users.
            </Typography>

          </Box>

        </Box>

        {/* Right */}

        <Button
          variant="contained"
          size="large"
          startIcon={<AddRoundedIcon />}
          onClick={onCreate}
          sx={{
            px: 3,
            py: 1.4,
            borderRadius: 3,
          }}
        >
          Create User
        </Button>

      </Box>

    </Paper>

  );
}