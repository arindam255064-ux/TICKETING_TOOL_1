
import { Outlet } from "react-router-dom";
import { Box, Toolbar } from "@mui/material";

import Sidebar from "../components/sidebar/Sidebar";
import Header from "../components/header/Header";

export default function MainLayout() {
  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "#F4F7FC",
      }}
    >
      {/* Sidebar */}
      <Sidebar />

      {/* Main Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Fixed Header */}
        <Header />

        {/* Space equal to AppBar height */}
        <Toolbar />

        {/* Page */}
        <Box
          sx={{
            flex: 1,
            pt: "90px",
            px: 4,
            pb: 4,
            bgcolor: "#F5F7FB",
            overflow: "auto",
          }}
        >
          <Box
            sx={{
              width: "100%",
              maxWidth: "100%",
              mx: "auto",
            }}
          >
            <Outlet />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
