import repository from "../repositories/ticketStatus.repository.js";

class TicketStatusService {

  async updateStatus(ticketId, status, user) {

    const ticket = await repository.findTicket(ticketId);

    if (!ticket) {
      throw new Error("Ticket not found");
    }

    if (
      user.role === "TEAM" &&
      ticket.assignedTeamId !== user.teamId
    ) {
      throw new Error(
        "This ticket is not assigned to your team"
      );
    }

    const updateData = {
      status,
    };

    if (
      user.role === "TEAM" &&
      !ticket.firstResponseAt
    ) {
      updateData.firstResponseAt = new Date();
    }

    if (status === "RESOLVED") {
      updateData.resolvedAt = new Date();
    }

    const updated =
      await repository.updateStatus(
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