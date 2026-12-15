import prisma from "../prisma/client.js";

class TicketUpdateRepository {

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

  async updateTicket(ticketId, data) {

    return prisma.ticket.update({

      where: {
        id: ticketId,
      },

      data,

    });

  }

}

export default new TicketUpdateRepository();