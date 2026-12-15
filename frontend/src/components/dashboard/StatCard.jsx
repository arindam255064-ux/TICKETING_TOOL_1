import {
  Card,
  CardContent,
  Typography,
  Box,
} from "@mui/material";

export default function StatCard({
  title,
  value,
  icon,
  color,
}) {
  return (
    <Card
      sx={{
        height: 160,
        borderRadius: 4,
        boxShadow: "0 10px 25px rgba(0,0,0,.08)",
        transition: ".3s",

        "&:hover": {
          transform: "translateY(-6px)",
          boxShadow: "0 18px 35px rgba(0,0,0,.15)",
        },
      }}
    >
      <CardContent
        sx={{
          height: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          p: 3,
        }}
      >
        {/* Left */}

        <Box>

          <Typography
            sx={{
              fontSize: 14,
              color: "#6B7280",
              fontWeight: 600,
              letterSpacing: .3,
            }}
          >
            {title}
          </Typography>

          <Typography
            sx={{
              fontSize: 42,
              fontWeight: 700,
              mt: 2,
              color: "#111827",
            }}
          >
            {value}
          </Typography>

        </Box>

        {/* Right */}

        <Box
          sx={{
            width: 72,
            height: 72,
            borderRadius: "20px",
            background: `${color}20`,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",

            "& svg": {
              color: color,
              fontSize: 36,
            },
          }}
        >
          {icon}
        </Box>

      </CardContent>
    </Card>
  );
}