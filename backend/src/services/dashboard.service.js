import dashboardRepository from "../repositories/dashboard.repository.js";

class DashboardService {
  async getDashboard(user) {
    const where = {};

    // Regular users see their own tickets plus tickets assigned to their team.
    if (user.role === "USER") {
      where.OR = [
        { createdById: user.id },
        ...(user.teamId ? [{ assignedTeamId: user.teamId }] : []),
      ];
    }

    // Team users see only tickets assigned to their team.
    if (user.role === "TEAM") {
      where.assignedTeamId = user.teamId;
    }

    // Other roles retain the existing unrestricted dashboard behavior.
    const tickets = await dashboardRepository.getTickets(where);
    const grouped = {};

    for (const ticket of tickets) {
      grouped[ticket.status] = (grouped[ticket.status] || 0) + 1;
    }

    const escalated = await dashboardRepository.getEscalatedCount(where);

    return {
      total: tickets.length,
      open: grouped.OPEN || 0,
      assigned: grouped.ASSIGNED || 0,
      inProgress: grouped.IN_PROGRESS || 0,
      resolved: grouped.RESOLVED || 0,
      closed: grouped.CLOSED || 0,
      cancelled: grouped.CANCELLED || 0,
      escalated,
      statusChart: Object.entries(grouped).map(([status, count]) => ({
        status,
        count,
      })),
    };
  }

  async getRecentTickets(user) {
    // Return two distinct lists for regular users so their personal tickets
    // are not mixed into the team's queue.
    if (user.role === "USER") {
      const [teamTickets, myTickets] = await Promise.all([
        user.teamId
          ? dashboardRepository.getRecentTickets({
              assignedTeamId: user.teamId,
              createdById: { not: user.id },
            })
          : Promise.resolve([]),
        dashboardRepository.getRecentTickets({
          createdById: user.id,
        }),
      ]);

      return { teamTickets, myTickets };
    }

    const where = user.role === "TEAM"
      ? { assignedTeamId: user.teamId }
      : {};

    return { tickets: await dashboardRepository.getRecentTickets(where) };
  }
}

export default new DashboardService();
