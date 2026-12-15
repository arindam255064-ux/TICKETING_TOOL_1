
import dashboardRepository from "../repositories/dashboard.repository.js";
import userRepository from "../repositories/user.repository.js";

class DashboardService {
  async getTicketVisibility(userId) {
    const user = await userRepository.getUserPermissions(userId);

    if (!user || user.status !== "ACTIVE") {
      throw new Error("User not found or inactive");
    }

    const permissions = new Set();

    for (const assignment of user.permissionSets || []) {
      const permissionSet = assignment.permissionSet;

      if (!permissionSet || !permissionSet.active) continue;

      for (const item of permissionSet.permissions || []) {
        const permission = item.permission;

        if (
          permission &&
          permission.active &&
          (!permission.module || permission.module.active)
        ) {
          permissions.add(permission.name);
        }
      }
    }

    // Users with ticket.view_all can see every ticket.
    if (permissions.has("ticket.view_all")) {
      return {};
    }

    // Everyone else sees their own tickets and their team's tickets.
    return {
      OR: [
        { createdById: user.id },
        ...(user.teamId
          ? [{ assignedTeamId: user.teamId }]
          : []),
      ],
    };
  }

  async getDashboard(user) {
    const where = await this.getTicketVisibility(user.id);

    const tickets = await dashboardRepository.getTickets(where);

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
      assigned: grouped.ASSIGNED || 0,
      inProgress: grouped.IN_PROGRESS || 0,
      resolved: grouped.RESOLVED || 0,
      closed: grouped.CLOSED || 0,
      cancelled: grouped.CANCELLED || 0,
      escalated,
      statusChart: Object.entries(grouped).map(
        ([status, count]) => ({
          status,
          count,
        })
      ),
    };
  }

  async getRecentTickets(user) {
    const where = await this.getTicketVisibility(user.id);

    return dashboardRepository.getRecentTickets(where);
  }
}

export default new DashboardService();
