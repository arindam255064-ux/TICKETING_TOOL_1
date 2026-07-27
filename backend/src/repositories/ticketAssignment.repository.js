import prisma from "../prisma/client.js";

class TicketAssignmentRepository {

  async findTicket(id) {
    return prisma.ticket.findUnique({
      where: {
        id,
      },
    });
  }

  async findTeam(id) {
    return prisma.team.findUnique({
      where: {
        id,
      },
    });
  }

  async assignTicket(ticketId, data) {
    return prisma.ticket.update({
      where: {
        id: ticketId,
      },
      data,
    });
  }

}

export default new TicketAssignmentRepository();