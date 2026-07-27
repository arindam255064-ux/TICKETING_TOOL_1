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

    const byStatus =
      Object.entries(grouped).map(
        ([status, count]) => ({
          status,
          count,
        })
      );

    const escalated =
      await dashboardRepository.getEscalatedCount(
        where
      );

    return {

      total: tickets.length,

      escalated,

      byStatus,

    };

  }

}

export default new DashboardService();