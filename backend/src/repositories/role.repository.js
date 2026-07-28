import prisma from "../prisma/client.js";

class RoleRepository {

  async findById(id) {
    return prisma.role.findUnique({
      where: {
        id,
      },
    });
  }


  async countUsers(id) {
  return prisma.user.count({
    where: {
      roleId: id,
    },
  });
}


  async findByName(name) {
    return prisma.role.findFirst({
      where: {
        name: {
          equals: name,
          mode: "insensitive",
        },
      },
    });
  }

  async create(data) {
    return prisma.role.create({
      data,
    });
  }

  async update(id, data) {
    return prisma.role.update({
      where: {
        id,
      },
      data,
    });
  }

  async deactivate(id) {
    return prisma.role.update({
      where: {
        id,
      },
      data: {
        active: false,
      },
    });
  }

  async findAll() {
    return prisma.role.findMany({
      where: {
        active: true,
      },
      orderBy: {
        name: "asc",
      },
      include: {
        _count: {
          select: {
            users: true,
            permissions: true,
          },
        },
      },
    });
  }

  async getDetails(id) {
    return prisma.role.findUnique({
      where: {
        id,
      },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
          },
          orderBy: {
            name: "asc",
          },
        },
        permissions: {
          include: {
            permission: true,
          },
        },
        _count: {
          select: {
            users: true,
            permissions: true,
          },
        },
      },
    });
  }

  

}

export default new RoleRepository();