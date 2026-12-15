
import prisma from "../prisma/client.js";

class PermissionSetRepository {
  // Get all modules and their permissions
  async getModules() {
    return prisma.permissionModule.findMany({
      where: { active: true },
      include: {
        permissions: {
          where: { active: true },
          orderBy: { name: "asc" },
        },
      },
      orderBy: { sortOrder: "asc" },
    });
  }

  // Get all Permission Sets
  async findAll() {
    return prisma.permissionSet.findMany({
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
        _count: {
          select: {
            users: true,
          },
        },
      },
      orderBy: { name: "asc" },
    });
  }

  // Find a Permission Set by ID
  async findById(id) {
    return prisma.permissionSet.findUnique({
      where: { id },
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
        _count: {
          select: {
            users: true,
          },
        },
      },
    });
  }

  // Find a Permission Set by name
  async findByName(name) {
    return prisma.permissionSet.findUnique({
      where: { name },
    });
  }

  // Create a Permission Set
  async create(name, description, permissionIds) {
    return prisma.permissionSet.create({
      data: {
        name,
        description,
        permissions: {
          create: permissionIds.map((permissionId) => ({
            permission: {
              connect: { id: permissionId },
            },
          })),
        },
      },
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
    });
  }

  // Update a Permission Set
  async update(id, name, description, permissionIds) {
    return prisma.$transaction(async (tx) => {
      await tx.permissionSetPermission.deleteMany({
        where: { permissionSetId: id },
      });

      return tx.permissionSet.update({
        where: { id },
        data: {
          name,
          description,
          permissions: {
            create: permissionIds.map((permissionId) => ({
              permission: {
                connect: { id: permissionId },
              },
            })),
          },
        },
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
      });
    });
  }

  // Get a user's Permission Set assignments
  async getUserAssignments(userId) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        permissionSets: {
          include: {
            permissionSet: {
              include: {
                permissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  // Replace all Permission Set assignments for a user
  async replaceUserAssignments(userId, permissionSetIds) {
    return prisma.$transaction(async (tx) => {
      await tx.userPermissionSet.deleteMany({
        where: { userId },
      });

      if (permissionSetIds.length > 0) {
        await tx.userPermissionSet.createMany({
          data: permissionSetIds.map((permissionSetId) => ({
            userId,
            permissionSetId,
          })),
        });
      }

      return tx.userPermissionSet.findMany({
        where: { userId },
        include: {
          permissionSet: true,
        },
      });
    });
  }
}

export default new PermissionSetRepository();
