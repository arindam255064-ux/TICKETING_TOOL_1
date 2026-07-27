import prisma from "../prisma/client.js";

class ReportRepository {

  async getTickets() {
    return prisma.ticket.findMany({
      include: {
        assignedTeam: {
          select: {
            name: true,
          },
        },
      },
    });
  }

}

export default new ReportRepository();