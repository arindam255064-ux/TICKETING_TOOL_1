import prisma from "../prisma/client.js";

class TicketRepository {

  async findTeam(teamId) {

  console.log("Searching Team:", teamId);

  return prisma.team.findUnique({
    where: {
      id: teamId,
    },
  });

}

  async create(data) {
    return prisma.ticket.create({
      data,
    });
  }

  async updateTicketNumber(id, ticketNumber) {
    return prisma.ticket.update({
      where: {
        id,
      },
      data: {
        ticketNumber,
      },
    });
  }

}

export default new TicketRepository();