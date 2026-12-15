
import prisma from "../prisma/client.js";

const ESCALATION_INTERVAL_MINUTES = 15;

class EscalationRepository {
  async getOverdueTickets() {
    return prisma.ticket.findMany({
      where: {
        // Stop escalating once the team has responded
        firstResponseAt: null,

        // Ignore paused tickets
        slaPausedAt: null,

        // Escalate only after the deadline
        escalationDueAt: {
          lte: new Date(),
        },

        // Ignore completed and paused tickets
        status: {
          notIn: [
            "ON_HOLD",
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
    const nextEscalationDueAt = new Date(
      Date.now() +
      ESCALATION_INTERVAL_MINUTES * 60 * 1000
    );

    return prisma.ticket.update({
      where: {
        id: ticketId,
      },

      data: {
        escalatedAt: new Date(),

        escalationLevel: {
          increment: 1,
        },

        escalationDueAt: nextEscalationDueAt,

        escalationMessage: message,
      },
    });
  }
}

export default new EscalationRepository();
