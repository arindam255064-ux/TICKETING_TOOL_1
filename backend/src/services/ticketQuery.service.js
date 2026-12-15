
import repository from "../repositories/ticketQuery.repository.js";
import userRepository from "../repositories/user.repository.js";

class TicketQueryService {
  async getUserPermissions(userId) {
    const user = await userRepository.getUserPermissions(userId);

    if (!user || user.status !== "ACTIVE") {
      throw new Error("User not found or inactive");
    }

    const permissions = new Set();

    for (const assignment of user.permissionSets || []) {
      const permissionSet = assignment.permissionSet;

      if (!permissionSet || !permissionSet.active) {
        continue;
      }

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

    return { user, permissions };
  }

  async getTickets(user) {
    const { user: currentUser, permissions } =
      await this.getUserPermissions(user.id);

    if (permissions.has("ticket.view_all")) {
      return repository.findAll({});
    }

    const where = {
      OR: [
        { createdById: currentUser.id },
        ...(currentUser.teamId
          ? [{ assignedTeamId: currentUser.teamId }]
          : []),
      ],
    };

    return repository.findAll(where);
  }

  async getTicket(id, user) {
    const { user: currentUser, permissions } =
      await this.getUserPermissions(user.id);

    const ticket = await repository.findById(
  id,
  permissions.has("ticket.internal_comment")
);

    if (!ticket) {
      return null;
    }

    if (permissions.has("ticket.view_all")) {
      return ticket;
    }

    if (ticket.createdById === currentUser.id) {
      return ticket;
    }

    if (
      currentUser.teamId &&
      ticket.assignedTeamId === currentUser.teamId
    ) {
      return ticket;
    }

    return null;
  }
}

export default new TicketQueryService();
