
import prisma from "../prisma/client.js";

class SlaRepository {
  async getResponseBreaches() {
    return prisma.ticket.findMany({
      where: {
        firstResponseAt: null,
        responseDueAt: {
          lte: new Date(),
        },
        responseSlaBreached: false,
        slaPausedAt: null,
        status: {
          notIn: [
            "ON_HOLD",
            "RESOLVED",
            "CLOSED",
            "CANCELLED",
          ],
        },
      },
    });
  }

  async getResolutionBreaches() {
    return prisma.ticket.findMany({
      where: {
        resolvedAt: null,
        resolutionDueAt: {
          lte: new Date(),
        },
        resolutionSlaBreached: false,
        slaPausedAt: null,
        status: {
          notIn: [
            "ON_HOLD",
            "RESOLVED",
            "CLOSED",
            "CANCELLED",
          ],
        },
      },
    });
  }

  async markResponseBreached(ticketId) {
    return prisma.ticket.update({
      where: {
        id: ticketId,
      },
      data: {
        responseSlaBreached: true,
      },
    });
  }

  async markResolutionBreached(ticketId) {
    return prisma.ticket.update({
      where: {
        id: ticketId,
      },
      data: {
        resolutionSlaBreached: true,
      },
    });
  }
}

export default new SlaRepository();
