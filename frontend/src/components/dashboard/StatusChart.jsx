import {
  Paper,
  Typography,
  Box,
  Divider,
} from "@mui/material";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const COLORS = [
  "#2563EB",
  "#F59E0B",
  "#10B981",
  "#EF4444",
  "#8B5CF6",
];

export default function StatusChart({
  data = [],
}) {

  return (

    <Paper
      elevation={0}
      sx={{
        borderRadius: 4,
        border: "1px solid #E5E7EB",
        p: 3,
      }}
    >

      <Typography
        variant="h6"
        fontWeight={700}
      >
        Ticket Overview
      </Typography>

      <Typography
        color="text.secondary"
        sx={{ mb: 3 }}
      >
        Distribution of tickets by status
      </Typography>

      <Box
        sx={{
          height: 260,
        }}
      >

        {data.length === 0 ? (

          <Box
            sx={{
              height: "100%",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              color: "#94A3B8",
            }}
          >
            No Data Available
          </Box>

        ) : (

          <ResponsiveContainer>

            <PieChart>

              <Pie
                data={data}
                dataKey="count"
                nameKey="status"
                innerRadius={70}
                outerRadius={95}
                paddingAngle={3}
              >

                {data.map((item, index) => (

                  <Cell
                    key={index}
                    fill={
                      COLORS[
                        index % COLORS.length
                      ]
                    }
                  />

                ))}

              </Pie>

              <Tooltip />

            </PieChart>

          </ResponsiveContainer>

        )}

      </Box>

      <Divider sx={{ my: 2 }} />

      <Box>

        {data.map((item, index) => (

          <Box
            key={item.status}
            display="flex"
            justifyContent="space-between"
            sx={{
              py: .8,
            }}
          >

            <Box
              display="flex"
              alignItems="center"
              gap={1}
            >

              <Box
                sx={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  bgcolor:
                    COLORS[
                      index % COLORS.length
                    ],
                }}
              />

              <Typography>

                {item.status}

              </Typography>

            </Box>

            <Typography
              fontWeight={700}
            >
              {item.count}
            </Typography>

          </Box>

        ))}

      </Box>

    </Paper>

  );

}