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
        team: true,
      },
    });
  }

  async findAll() {
    return prisma.user.findMany({
      include: {
        team: true,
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
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    });
  }

}

export default new UserRepository();