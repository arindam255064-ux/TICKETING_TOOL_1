import { useEffect, useState } from "react";
import { Box, CircularProgress, Paper, Typography } from "@mui/material";

import DashboardHeader from "../../components/dashboard/DashboardHeader";
import StatCard from "../../components/dashboard/StatCard";
import StatusChart from "../../components/dashboard/StatusChart";
import RecentTickets from "../../components/dashboard/RecentTickets";
import QuickActions from "../../components/dashboard/QuickActions";

import { getDashboard } from "../../api/dashboard.api";
import { getRecentTickets } from "../../api/recentTickets.api";

import "../../styles/dashboard.css";

import {
  ConfirmationNumber,
  Assignment,
  CheckCircle,
  WarningAmber,
} from "@mui/icons-material";

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [ticketGroups, setTicketGroups] = useState({ tickets: [], teamTickets: [], myTickets: [] });

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      const [dashboard, recent] = await Promise.all([
        getDashboard(),
        getRecentTickets(),
      ]);

      setStats(dashboard);
      setTicketGroups(recent || { tickets: [], teamTickets: [], myTickets: [] });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "70vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box className="dashboard">

      {/* ===================== TOP SECTION ===================== */}

      <div className="top-grid">

        <DashboardHeader
  title="Dashboard"
  subtitle="Welcome back. Here's today's Service Desk overview."
  buttonText="Create Ticket"
  onButtonClick={() => {
    window.location.href = "/tickets?create=true";
  }}
/>

        <Paper
          elevation={0}
          sx={{
            borderRadius: 4,
            p: 3,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            boxShadow: "0 8px 24px rgba(0,0,0,.08)",
          }}
        >

          <Typography
            variant="h6"
            fontWeight={700}
            mb={3}
          >
            Today's Summary
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 3,
            }}
          >

            <Box>
              <Typography
                variant="h3"
                fontWeight={700}
                color="primary"
              >
                {stats.total}
              </Typography>

              <Typography color="text.secondary">
                Total Tickets
              </Typography>
            </Box>

            <Box>
              <Typography
                variant="h3"
                fontWeight={700}
                color="warning.main"
              >
                {stats.open}
              </Typography>

              <Typography color="text.secondary">
                Open
              </Typography>
            </Box>

            <Box>
              <Typography
                variant="h3"
                fontWeight={700}
                color="success.main"
              >
                {stats.resolved}
              </Typography>

              <Typography color="text.secondary">
                Resolved
              </Typography>
            </Box>

            <Box>
              <Typography
                variant="h3"
                fontWeight={700}
                color="error.main"
              >
                {stats.escalated}
              </Typography>

              <Typography color="text.secondary">
                Escalated
              </Typography>
            </Box>

          </Box>

        </Paper>

      </div>

      {/* ===================== KPI CARDS ===================== */}

      <div className="stats-grid">

        <StatCard
          title="Total Tickets"
          value={stats.total}
          icon={<ConfirmationNumber />}
          color="#2563EB"
        />

        <StatCard
          title="Open Tickets"
          value={stats.open}
          icon={<Assignment />}
          color="#F59E0B"
        />

        <StatCard
          title="Resolved"
          value={stats.resolved}
          icon={<CheckCircle />}
          color="#16A34A"
        />

        <StatCard
          title="Escalated"
          value={stats.escalated}
          icon={<WarningAmber />}
          color="#DC2626"
        />

      </div>

      {/* ===================== CHART + ACTIONS ===================== */}

      <div className="middle-grid">

        <StatusChart
          data={stats.statusChart}
        />

        <QuickActions />

      </div>

      {/* ===================== RECENT TICKETS ===================== */}

      <RecentTickets
        tickets={ticketGroups.tickets || []}
        teamTickets={ticketGroups.teamTickets || []}
        myTickets={ticketGroups.myTickets || []}
      />

    </Box>
  );
}