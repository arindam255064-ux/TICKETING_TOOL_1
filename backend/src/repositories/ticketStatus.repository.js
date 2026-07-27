import prisma from "../prisma/client.js";

class TicketStatusRepository {

  async findTicket(id) {
    return prisma.ticket.findUnique({
      where: { id },
      include: {
        createdBy: true,
        assignedTeam: true,
      },
    });
  }

  async updateStatus(ticketId, data) {
    return prisma.ticket.update({
      where: {
        id: ticketId,
      },
      data,
    });
  }

}

export default new TicketStatusRepository();