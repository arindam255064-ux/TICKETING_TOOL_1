import {
  Avatar,
  Box,
  Typography,
  Chip,
} from "@mui/material";

import { useSelector } from "react-redux";

export default function DashboardHeader() {

  const user = useSelector(
    (state) => state.auth.user
  );

  const now = new Date();

  const hour = now.getHours();

  let greeting = "Good Evening";

  if (hour < 12) greeting = "Good Morning";
  else if (hour < 17) greeting = "Good Afternoon";

  return (
   <Box
  className="dashboard-header"
  display="flex"
  justifyContent="space-between"
  alignItems="center"
    >
      <Box>

        <Typography
          variant="h4"
          fontWeight={700}
        >
          {greeting},
          {" "}
          {user?.name}
        </Typography>

        <Typography
          color="text.secondary"
          mt={1}
        >
          Welcome to the DCB Ticketing Portal
        </Typography>

      </Box>

      <Box
        display="flex"
        alignItems="center"
        gap={2}
      >

        <Chip
          color="primary"
          label={user?.role}
        />

        <Avatar>
          {user?.name?.charAt(0)}
        </Avatar>

      </Box>
    </Box>
  );

}