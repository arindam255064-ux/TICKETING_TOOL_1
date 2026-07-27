import prisma from "../prisma/client.js";

class TicketAttachmentRepository {

  async findTicket(id) {
    return prisma.ticket.findUnique({
      where: {
        id,
      },
    });
  }

  async getAttachments(ticketId) {
    return prisma.ticketAttachment.findMany({
      where: {
        ticketId,
      },
      include: {
        uploadedBy: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async create(data) {
    return prisma.ticketAttachment.create({
      data,
    });
  }

  async findAttachment(id) {
    return prisma.ticketAttachment.findUnique({
      where: {
        id,
      },
      include: {
        ticket: true,
      },
    });
  }

}

export default new TicketAttachmentRepository();