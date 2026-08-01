import dashboardRepository from "../repositories/dashboard.repository.js";

class DashboardService {

  async getDashboard(user) {

  const where = {};

  if (user.role === "USER") {
    where.createdById = user.id;
  }

  if (user.role === "TEAM") {
    where.assignedTeamId = user.teamId;
  }

  const tickets =
    await dashboardRepository.getTickets(where);

  const grouped = {};

  for (const ticket of tickets) {

    grouped[ticket.status] =
      (grouped[ticket.status] || 0) + 1;

  }

  const escalated =
    await dashboardRepository.getEscalatedCount(where);

  return {

    total: tickets.length,

    open: grouped.OPEN || 0,

    inProgress:
      grouped.IN_PROGRESS || 0,

    resolved:
      grouped.RESOLVED || 0,

    closed:
      grouped.CLOSED || 0,

    escalated,

    statusChart:
      Object.entries(grouped).map(
        ([status, count]) => ({
          status,
          count,
        })
      ),

  };

}

async getRecentTickets(user) {

  const where = {};

  if (user.role === "USER") {
    where.createdById = user.id;
  }

  if (user.role === "TEAM") {
    where.assignedTeamId = user.teamId;
  }

  return dashboardRepository.getRecentTickets(where);

}

}

export default new DashboardService();