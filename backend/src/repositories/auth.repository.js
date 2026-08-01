import prisma from "../prisma/client.js";

class AuthRepository {
  async findUserByEmail(email) {
  return prisma.user.findUnique({
    where: {
      email: email.toLowerCase(),
    },
    include: {
      role: {
        include: {
          permissions: {
            include: {
              permission: true,
            },
          },
        },
      },
      team: true,
      department: true,
    },
  });
}

  async findUserById(id) {
  return prisma.user.findUnique({
    where: {
      id,
    },
    include: {
      role: {
        include: {
          permissions: {
            include: {
              permission: true,
            },
          },
        },
      },
      team: true,
      department: true,
    },
  });
}

  async updatePassword(userId, passwordHash) {
    return prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        passwordHash,
      },
    });
  }

  async createSession(data) {
    return prisma.userSession.create({
      data,
    });
  }

  async deleteSession(token) {
    return prisma.userSession.deleteMany({
      where: {
        token,
      },
    });
  }
}

export default new AuthRepository();