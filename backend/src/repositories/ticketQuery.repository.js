import prisma from "../prisma/client.js";

class TicketQueryRepository {

  async findAll(where = {}) {
    return prisma.ticket.findMany({
      where,
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        assignedTeam: {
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


async findById(id, includeInternalComments = false) {
  return prisma.ticket.findUnique({
    where: {
      id,
    },
    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      assignedTeam: true,
      comments: {
        where: includeInternalComments
          ? {}
          : { internal: false },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              role: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: "asc",
        },
      },
    },
  });
}


}

export default new TicketQueryRepository();
