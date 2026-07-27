import prisma from "../prisma/client.js";

class CommentRepository {

  async findTicket(id) {
    return prisma.ticket.findUnique({
      where: {
        id,
      },
    });
  }

  async create(data) {
    return prisma.ticketComment.create({
      data,
    });
  }

  async markFirstResponse(ticketId) {
    return prisma.ticket.update({
      where: {
        id: ticketId,
      },
      data: {
        firstResponseAt: new Date(),
      },
    });
  }

}

export default new CommentRepository();