import prisma from "../prisma/client.js";

class DashboardRepository {

  async getTickets(where = {}) {
    return prisma.ticket.findMany({
      where,
      select: {
        status: true,
      },
    });
  }

  async getEscalatedCount(where = {}) {
    return prisma.ticket.count({
      where: {
        ...where,
        escalatedAt: {
          not: null,
        },
      },
    });
  }

}

export default new DashboardRepository();