import prisma from "../prisma/client.js";

class AdminRepository {

  findUserByEmail(email) {
    return prisma.user.findUnique({
      where: {
        email,
      },
    });
  }

  findUserById(id) {
    return prisma.user.findUnique({
      where: {
        id,
      },
    });
  }

  findTeamByName(name) {
    return prisma.team.findFirst({
      where: {
        name: {
          equals: name,
          mode: "insensitive",
        },
      },
    });
  }

  createTeam(name) {
    return prisma.team.create({
      data: {
        name,
      },
    });
  }

  createUser(data) {
    return prisma.user.create({
      data,
    });
  }

  createPasswordReset(data) {
    return prisma.passwordReset.create({
      data,
    });
  }

  // 👇 This method belongs INSIDE the class
  getUsers() {
  return prisma.user.findMany({
    select: {
      id: true,
      employeeCode: true,
      name: true,
      email: true,
      phone: true,
      status: true,
      createdAt: true,
      updatedAt: true,

      role: {
        select: {
          id: true,
          name: true,
        },
      },

      department: {
        select: {
          id: true,
          name: true,
        },
      },

      team: {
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

getUserById(id) {
  return prisma.user.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
      employeeCode: true,
      name: true,
      email: true,
      phone: true,
      status: true,
      createdAt: true,
      updatedAt: true,

      role: {
        select: {
          id: true,
          name: true,
        },
      },

      department: {
        select: {
          id: true,
          name: true,
        },
      },

      team: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}

updateUser(id, data) {
  return prisma.user.update({
    where: {
      id,
    },
    data,
    include: {
      role: true,
      department: true,
      team: true,
    },
  });
}

async findUserByEmailExcept(email, userId) {
  return prisma.user.findFirst({
    where: {
      email: {
        equals: email,
        mode: "insensitive",
      },
      NOT: {
        id: userId,
      },
    },
  });
}

async findTeamById(id) {
  return prisma.team.findUnique({
    where: {
      id,
    },
  });
}

async updateUser(id, data) {
  return prisma.user.update({
    where: {
      id,
    },
    data,
  });
}


async deletePasswordResets(userId) {
  return prisma.passwordReset.deleteMany({
    where: {
      userId,
    },
  });
}

async createPasswordReset(data) {
  return prisma.passwordReset.create({
    data,
  });
}

async deactivateUser(id) {
  return prisma.user.update({
    where: {
      id,
    },
    data: {
      status: "INACTIVE",
    },
  });
}


async activateUser(id) {
  return prisma.user.update({
    where: {
      id,
    },
    data: {
      status: "ACTIVE",
    },
  });
}

}

export default new AdminRepository();