import {
  Grid,
  Paper,
  Typography,
} from "@mui/material";

export default function TicketStats({
  tickets,
}) {

  const total = tickets.length;

  const open = tickets.filter(
    (t) => t.status === "OPEN"
  ).length;

  const inProgress = tickets.filter(
    (t) => t.status === "IN_PROGRESS"
  ).length;

  const closed = tickets.filter(
    (t) => t.status === "CLOSED"
  ).length;

  const cards = [
    {
      title: "Total Tickets",
      value: total,
      color: "#2563EB",
    },
    {
      title: "Open",
      value: open,
      color: "#F59E0B",
    },
    {
      title: "In Progress",
      value: inProgress,
      color: "#7C3AED",
    },
    {
      title: "Closed",
      value: closed,
      color: "#16A34A",
    },
  ];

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
            xs: 12,
            sm: 6,
            md: 3,
          }}
        >
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 4,
              border: "1px solid #E5E7EB",
              transition: ".25s",

              "&:hover": {
                transform: "translateY(-4px)",
                boxShadow:
                  "0 10px 20px rgba(0,0,0,.08)",
              },
            }}
          >
            <Typography
              color="text.secondary"
            >
              {card.title}
            </Typography>

            <Typography
              sx={{
                mt: 2,
                fontSize: 38,
                fontWeight: 700,
                color: card.color,
              }}
            >
              {card.value}
            </Typography>
          </Paper>
        </Grid>
      ))}
    </Grid>
  );
}