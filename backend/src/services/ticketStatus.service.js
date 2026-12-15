
import repository from "../repositories/ticketStatus.repository.js";
import userRepository from "../repositories/user.repository.js";
import { canAccessTicket } from "./ticket.utility.js";

class TicketStatusService {
  async updateStatus(ticketId, status, user) {
    const ticket = await repository.findTicket(ticketId);

    if (!ticket) {
      throw new Error("Ticket not found");
    }

    const currentUser = await userRepository.getUserPermissions(user.id);

    if (!currentUser || currentUser.status !== "ACTIVE") {
      throw new Error("User not found or inactive");
    }

    // Enforce ticket visibility independently of role.
    if (!(await canAccessTicket(currentUser, ticket))) {
      throw new Error("Access denied");
    }

    const isAssignedTeamMember =
      Boolean(currentUser.teamId) &&
      currentUser.teamId === ticket.assignedTeamId;

    const now = new Date();

    const updateData = {
      status,
    };

    // =========================================
    // PAUSE SLA
    // =========================================

    if (
      status === "ON_HOLD" &&
      ticket.status !== "ON_HOLD"
    ) {
      updateData.slaPausedAt = now;
    }

    // =========================================
    // RESUME SLA
    // =========================================

    if (
      ticket.status === "ON_HOLD" &&
      status !== "ON_HOLD" &&
      ticket.slaPausedAt
    ) {
      const pausedAt = new Date(
        ticket.slaPausedAt
      ).getTime();

      const pausedDuration = Math.max(
        0,
        now.getTime() - pausedAt
      );

      if (ticket.responseDueAt) {
        updateData.responseDueAt = new Date(
          new Date(ticket.responseDueAt).getTime() +
          pausedDuration
        );
      }

      if (ticket.resolutionDueAt) {
        updateData.resolutionDueAt = new Date(
          new Date(ticket.resolutionDueAt).getTime() +
          pausedDuration
        );
      }

      if (ticket.escalationDueAt) {
        updateData.escalationDueAt = new Date(
          new Date(ticket.escalationDueAt).getTime() +
          pausedDuration
        );
      }

      updateData.slaPausedAt = null;
    }

    // =========================================
    // FIRST RESPONSE
    // =========================================

    if (
      status !== "ON_HOLD" &&
      isAssignedTeamMember &&
      !ticket.firstResponseAt
    ) {
      updateData.firstResponseAt = now;
    }

    // =========================================
    // RESOLUTION
    // =========================================

    if (status === "RESOLVED") {
      updateData.resolvedAt = now;
    }

    // =========================================
    // UPDATE DATABASE
    // =========================================

    const updated = await repository.updateStatus(
      ticketId,
      updateData
    );

    return {
      previous: ticket,
      current: updated,
    };
  }
}

export default new TicketStatusService();
