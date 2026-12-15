import {
  Grid,
  Paper,
  Typography,
} from "@mui/material";

export default function UserStats({
  users,
}) {

  const total = users.length;

  const active = users.filter(
    u => u.status === "ACTIVE"
  ).length;

  const inactive = users.filter(
    u => u.status === "INACTIVE"
  ).length;

  const admins = users.filter(
    u =>
      u.role?.name === "ADMIN" ||
      u.role?.name === "SUPER_ADMIN"
  ).length;

  const cards = [
    {
      title: "Total Users",
      value: total,
      color: "#2563EB",
    },
    {
      title: "Active",
      value: active,
      color: "#16A34A",
    },
    {
      title: "Inactive",
      value: inactive,
      color: "#DC2626",
    },
    {
      title: "Administrators",
      value: admins,
      color: "#EA580C",
    },
  ];

  return (
    <Grid
  container
  spacing={3}
  sx={{
    width: "100%",
    mb: 3,
  }}
>
      {cards.map(card => (
        <Grid
          key={card.title}
          size={{
            xs:12,
            sm:6,
            md:3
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
            <Typography
              color="text.secondary"
            >
              {card.title}
            </Typography>

            <Typography
              sx={{
                mt:2,
                fontSize:38,
                fontWeight:700,
                color:card.color,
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