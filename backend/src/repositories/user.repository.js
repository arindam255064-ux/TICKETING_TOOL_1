import prisma from "../prisma/client.js";

class UserRepository {

  async findByEmail(email) {
    return prisma.user.findUnique({
      where: {
        email,
      },
      include: {
        team: true,
      },
    });
  }

  async findById(id) {
  return prisma.user.findUnique({
    where: {
      id,
    },
    include: {
      role: true,
      department: true,
      team: true,
    },
  });
}

async findAll() {
  return prisma.user.findMany({
    include: {
      team: true,
      department: true,
      role: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

  async create(data) {
    return prisma.user.create({
      data,
    });
  }

  async update(id, data) {
    return prisma.user.update({
      where: {
        id,
      },
      data,
    });
  }

  async deactivate(id) {
    return prisma.user.update({
      where: {
        id,
      },
      data: {
        active: false,
      },
    });
  }



async getUserPermissions(id) {
  return prisma.user.findUnique({
    where: {
      id,
    },
    include: {
      role: {
        select: {
          id: true,
          name: true,
          description: true,
        },
      },
      permissionSets: {
        include: {
          permissionSet: {
            include: {
              permissions: {
                include: {
                  permission: {
                    include: {
                      module: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });
}




async getUsersWithoutTeam() {
  return prisma.user.findMany({
    where: {
      teamId: null,
      status: "ACTIVE",
    },

    select: {
      id: true,
      name: true,
      email: true,

      departmentId: true,

      department: {
        select: {
          id: true,
          name: true,
        },
      },

      role: {
        select: {
          id: true,
          name: true,
        },
      },
    },

    orderBy: {
      name: "asc",
    },
  });
}


async assignTeam(userId, teamId) {
  return prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      team: {
        connect: {
          id: teamId,
        },
      },
    },
    include: {
      team: true,
    },
  });
}


async removeFromTeam(userId) {
  return prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      team: {
        disconnect: true,
      },
    },
    include: {
      team: true,
    },
  });
}



}

export default new UserRepository();
