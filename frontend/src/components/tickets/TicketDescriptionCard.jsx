import {
  Paper,
  Typography,
} from "@mui/material";

export default function TicketDescriptionCard({
  ticket,
}) {

  return (

    <Paper
      elevation={0}
      sx={{
        p:4,
        borderRadius:4,
        border:"1px solid #E5E7EB",
      }}
    >

      <Typography
        variant="h6"
        fontWeight={700}
        mb={3}
      >
        Description
      </Typography>

      <Typography
        sx={{
          whiteSpace:"pre-wrap",
          lineHeight:1.8,
        }}
      >
        {ticket.description}
      </Typography>

    </Paper>

  );

}