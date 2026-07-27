import repository from "../repositories/ticketQuery.repository.js";

class TicketQueryService {

  async getTickets(user) {

    const where = {};

    if (user.role === "USER") {
      where.createdById = user.id;
    }

    if (user.role === "TEAM") {
      where.assignedTeamId = user.teamId;
    }

    return repository.findAll(where);

  }

  async getTicket(id) {
    return repository.findById(id);
  }

}

export default new TicketQueryService();