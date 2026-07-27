import prisma from "../prisma/client.js";

class TeamRepository {

  async findAll() {
  return prisma.team.findMany({
    where: {
      active: true,
    },
    orderBy: {
      name: "asc",
    },
    select: {
      id: true,
      name: true,
    },
  });
}

  async findByName(name) {
    return prisma.team.findFirst({
      where: {
        name: {
          equals: name,
          mode: "insensitive",
        },
      },
    });
  }

  async findById(id) {
    return prisma.team.findUnique({
      where: {
        id,
      },
      include: {
        department: true,
        users: true,
        tickets: true,
      },
    });
  }

  async create(data) {
    return prisma.team.create({
      data,
    });
  }

  async update(id, data) {
    return prisma.team.update({
      where: {
        id,
      },
      data,
    });
  }

  async delete(id) {
    return prisma.team.delete({
      where: {
        id,
      },
    });
  }

  async getAllForAdmin() {
  return prisma.team.findMany({
    include: {
      department: {
        select: {
          id: true,
          name: true,
        },
      },
      _count: {
        select: {
          users: true,
          tickets: true,
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });
}

async getTeamDetails(id) {
  return prisma.team.findUnique({
    where: {
      id,
    },
    include: {
      department: true,

      users: {
        select: {
          id: true,
          name: true,
          email: true,
          status: true,
          role: {
            select: {
              name: true,
            },
          },
        },
      },

      tickets: {
        select: {
          id: true,
          ticketNumber: true,
          title: true,
          priority: true,
          status: true,
          createdAt: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },

      _count: {
        select: {
          users: true,
          tickets: true,
        },
      },
    },
  });
}

async updateTeam(id, data) {
  return prisma.team.update({
    where: {
      id,
    },
    data,
  });
}

async findById(id) {
  return prisma.team.findUnique({
    where: {
      id,
    },
  });
}

async deactivate(id) {
  return prisma.team.update({
    where: {
      id,
    },
    data: {
      active: false,
    },
  });
}

}




export default new TeamRepository();