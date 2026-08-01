import { useEffect, useState } from "react";

import {
  Grid,
  CircularProgress,
} from "@mui/material";

import {
  ConfirmationNumber,
  WarningAmber,
  Assignment,
  CheckCircle,
} from "@mui/icons-material";
import "../../styles/dashboard.css";
import DashboardHeader from "../../components/dashboard/DashboardHeader";
import StatCard from "../../components/dashboard/StatCard";
import StatusChart from "../../components/dashboard/StatusChart";
import RecentTickets from "../../components/dashboard/RecentTickets";
import QuickActions from "../../components/dashboard/QuickActions";

import { getDashboard } from "../../api/dashboard.api";
import { getRecentTickets } from "../../api/recentTickets.api";

export default function Dashboard() {

  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState(null);

  const [tickets, setTickets] = useState([]);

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
      setTickets(recent);

    } catch (err) {

      console.error(err);

    } finally {

      setLoading(false);

    }

  }

  if (loading) {
    return <CircularProgress />;
  }

  return (

    <div className="dashboard-page">
      <DashboardHeader />

      <Grid container spacing={3}>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Tickets"
            value={stats.total}
            icon={<ConfirmationNumber fontSize="inherit" />}
            color="#1976d2"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Open Tickets"
            value={stats.open}
            icon={<Assignment fontSize="inherit" />}
            color="#ed6c02"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Resolved"
            value={stats.resolved}
            icon={<CheckCircle fontSize="inherit" />}
            color="#2e7d32"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Escalated"
            value={stats.escalated}
            icon={<WarningAmber fontSize="inherit" />}
            color="#d32f2f"
          />
        </Grid>

        <Grid item xs={12} md={8}>
          <StatusChart
            data={stats.statusChart}
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <QuickActions />
        </Grid>

        <Grid item xs={12}>
          <RecentTickets
            tickets={tickets}
          />
        </Grid>

      </Grid>

   </div>

  );

}