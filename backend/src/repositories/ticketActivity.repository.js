import prisma from "../prisma/client.js";

class TicketActivityRepository {

  async findTicket(id) {
    return prisma.ticket.findUnique({
      where: {
        id,
      },
    });
  }

  async getActivities(ticketId) {
    return prisma.ticketActivity.findMany({
      where: {
        ticketId,
      },
      include: {
        user: {
          include: {
            role: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

}

export default new TicketActivityRepository();