
import ticketRepository from "../repositories/ticket.repository.js";

import {
  calculateSlaDeadlines,
  createEscalationDeadline,
} from "./ticket.utility.js";

class TicketService {

  async createTicket(data, userId) {

    console.log("Received Team ID:", data.teamId);

    const team =
      await ticketRepository.findTeam(data.teamId);

    console.log("Team Found:", team);

    if (!team) {
      throw new Error("Team not found");
    }

    const escalationDueAt =
      createEscalationDeadline();

    const {
      responseDueAt,
      resolutionDueAt,
    } = await calculateSlaDeadlines(
      data.priority
    );

    const ticket =
      await ticketRepository.create({

        title: data.title,

        description: data.description,

        category: data.category,

        serverDetails: data.serverDetails || null,

        applicationName: data.applicationName || null,

        applicationOwner: data.applicationOwner || null,

        priority: data.priority,

        status: "ASSIGNED",

        createdById: userId,

        assignedTeamId: team.id,

        escalationDueAt,

        escalationLevel: 0,

        responseDueAt,

        resolutionDueAt,

        ticketNumber: "TEMP",

      });

    const ticketNumber =
      `DCB-${new Date().getFullYear()}-${ticket.id.slice(-6).toUpperCase()}`;

    await ticketRepository.updateTicketNumber(
      ticket.id,
      ticketNumber
    );

    return {
      ticket,
      ticketNumber,
    };

  }

}

export default new TicketService();
