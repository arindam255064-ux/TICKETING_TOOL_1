import prisma from "../prisma/client.js";

class PermissionRepository {

  async findById(id) {
    return prisma.permission.findUnique({
      where: {
        id,
      },
    });
  }

  async findByName(name) {
    return prisma.permission.findFirst({
      where: {
        name: {
          equals: name,
          mode: "insensitive",
        },
      },
    });
  }

  async create(data) {
    return prisma.permission.create({
      data,
    });
  }

  async update(id, data) {
    return prisma.permission.update({
      where: {
        id,
      },
      data,
    });
  }

  async deactivate(id) {
    return prisma.permission.update({
      where: {
        id,
      },
      data: {
        active: false,
      },
    });
  }

  async findAll() {
    return prisma.permission.findMany({
      where: {
        active: true,
      },
      orderBy: {
        name: "asc",
      },
      include: {
        _count: {
          select: {
            rolePermissions: true,
          },
        },
      },
    });
  }

  async getDetails(id) {
    return prisma.permission.findUnique({
      where: {
        id,
      },
      include: {
        rolePermissions: {
          include: {
            role: true,
          },
        },
        _count: {
          select: {
            rolePermissions: true,
          },
        },
      },
    });
  }

  async countRoles(id) {
    return prisma.rolePermission.count({
      where: {
        permissionId: id,
      },
    });
  }

async getDetails(id) {
  return prisma.permission.findUnique({
    where: {
      id,
    },
    include: {
      rolePermissions: {
        include: {
          role: true,
        },
      },
      _count: {
        select: {
          rolePermissions: true,
        },
      },
    },
  });
}


}



export default new PermissionRepository();