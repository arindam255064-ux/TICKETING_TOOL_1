import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  Paper,
  Typography,
} from "@mui/material";

const COLORS = [
  "#1976d2",
  "#2e7d32",
  "#ed6c02",
  "#d32f2f",
];

export default function StatusChart({
  data,
}) {

  return (

   <Paper className="dashboard-card" sx={{ p:3,height:350 }}>
      <Typography
        variant="h6"
        mb={2}
      >
        Ticket Status
      </Typography>

      <ResponsiveContainer
        width="100%"
        height="90%"
      >

        <PieChart>

          <Pie
            data={data}
            dataKey="count"
            nameKey="status"
            outerRadius={100}
          >

            {data.map((entry,index)=>(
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

    </Paper>

  );

}