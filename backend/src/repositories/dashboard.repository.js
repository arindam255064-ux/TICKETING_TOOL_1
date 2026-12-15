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

  async getOverdueCount(where = {}) {

    return prisma.ticket.count({

      where: {

        ...where,

        responseDueAt: {
          lt: new Date(),
        },

        firstResponseAt: null,

        status: {
          notIn: [
            "RESOLVED",
            "CLOSED",
            "CANCELLED",
          ],
        },

      },

    });

  }

  async getRecentTickets(where = {}) {

    return prisma.ticket.findMany({

      where,

      take: 10,

      orderBy: {
        createdAt: "desc",
      },

      select: {
        id: true,
        ticketNumber: true,
        title: true,
        priority: true,
        status: true,
        createdAt: true,
      },

    });

  }

}

export default new DashboardRepository();