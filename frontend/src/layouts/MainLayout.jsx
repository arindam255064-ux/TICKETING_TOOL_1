import { Outlet } from "react-router-dom";
import { Box } from "@mui/material";

import Sidebar from "../components/sidebar/Sidebar";
import Header from "../components/header/Header";

export default function MainLayout() {
  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        background: "#F4F7FC",
      }}
    >
      {/* Sidebar */}
      <Sidebar />

      {/* Right Side */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          ml: "260px",
          minHeight: "100vh",
        }}
      >
        {/* Top Header */}
        <Header />

        {/* Main Content */}
        <Box
          sx={{
            flex: 1,
            p: 4,
            background: "#F4F7FC",
            overflow: "auto",
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}