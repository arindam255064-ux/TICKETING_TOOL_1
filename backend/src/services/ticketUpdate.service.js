import repository from "../repositories/ticketUpdate.repository.js";

class TicketUpdateService {

  async update(ticketId, data) {

    const ticket =
      await repository.findTicket(ticketId);

    if (!ticket) {
      throw new Error("Ticket not found");
    }

    if (data.teamId) {

      const team =
        await repository.findTeam(data.teamId);

      if (!team) {
        throw new Error("Selected team does not exist");
      }

      data.assignedTeamId = team.id;

      delete data.teamId;

    }

    return repository.updateTicket(
      ticketId,
      data
    );

  }

}

export default new TicketUpdateService();