import prisma from "../prisma/client.js";

class EscalationRepository {

  async getOverdueTickets() {

    return prisma.ticket.findMany({
      where: {
        firstResponseAt: null,
        escalatedAt: null,
        escalationDueAt: {
          lte: new Date(),
        },
        status: {
          notIn: [
            "RESOLVED",
            "CLOSED",
            "CANCELLED",
          ],
        },
      },
      include: {
        assignedTeam: true,
      },
    });

  }

  async escalate(ticketId, message) {

    return prisma.ticket.update({
      where: {
        id: ticketId,
      },
      data: {
        escalatedAt: new Date(),
        escalationLevel: 1,
        escalationMessage: message,
      },
    });

  }

}

export default new EscalationRepository();