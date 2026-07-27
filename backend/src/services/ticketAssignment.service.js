import repository from "../repositories/ticketAssignment.repository.js";

import {
  createEscalationDeadline,
} from "./ticket.utility.js";

class TicketAssignmentService {

  async assign(ticketId, teamId) {

    const ticket =
      await repository.findTicket(ticketId);

    if (!ticket) {
      throw new Error("Ticket not found");
    }

    const team =
      await repository.findTeam(teamId);

    if (!team) {
      throw new Error("Selected team does not exist");
    }

    const escalationDueAt =
      createEscalationDeadline();

    const updated =
      await repository.assignTicket(
        ticketId,
        {
          assignedTeamId: team.id,
          status: "ASSIGNED",
          firstResponseAt: null,
          escalationDueAt,
          escalatedAt: null,
          escalationLevel: 0,
        }
      );

    return {
      ticket,
      team,
      updated,
      escalationDueAt,
    };

  }

}

export default new TicketAssignmentService();