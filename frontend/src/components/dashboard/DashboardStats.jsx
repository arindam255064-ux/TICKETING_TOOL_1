import {
  Grid,
  Paper,
  Typography,
  Box,
} from "@mui/material";

import PeopleRoundedIcon from "@mui/icons-material/PeopleRounded";
import ConfirmationNumberRoundedIcon from "@mui/icons-material/ConfirmationNumberRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";

const cards = [

  {
    title: "Users",
    value: 24,
    icon: <PeopleRoundedIcon />,
    color: "#2563EB",
  },

  {
    title: "Open Tickets",
    value: 42,
    icon: <ConfirmationNumberRoundedIcon />,
    color: "#F59E0B",
  },

  {
    title: "Resolved",
    value: 138,
    icon: <CheckCircleRoundedIcon />,
    color: "#10B981",
  },

  {
    title: "SLA Breached",
    value: 5,
    icon: <WarningAmberRoundedIcon />,
    color: "#EF4444",
  },

];

export default function DashboardStats() {

  return (

    <Grid
      container
      spacing={3}
      sx={{ mb: 3 }}
    >

      {cards.map((card) => (

        <Grid
          key={card.title}
          size={{
            xs:12,
            sm:6,
            md:3,
          }}
        >

          <Paper
            elevation={0}
            sx={{
              p:3,
              borderRadius:4,
              border:"1px solid #E5E7EB",
            }}
          >

            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
            >

              <Box>

                <Typography
                  color="text.secondary"
                >
                  {card.title}
                </Typography>

                <Typography
                  sx={{
                    fontSize:36,
                    fontWeight:700,
                    mt:1,
                  }}
                >
                  {card.value}
                </Typography>

              </Box>

              <Box
                sx={{
                  width:60,
                  height:60,
                  borderRadius:"50%",
                  bgcolor:card.color,
                  color:"#fff",
                  display:"flex",
                  alignItems:"center",
                  justifyContent:"center",
                }}
              >
                {card.icon}
              </Box>

            </Box>

          </Paper>

        </Grid>

      ))}

    </Grid>

  );

}