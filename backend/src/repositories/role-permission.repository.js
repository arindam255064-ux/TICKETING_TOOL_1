import prisma from "../prisma/client.js";

class RolePermissionRepository {

  async findRole(id) {
    return prisma.role.findUnique({
      where: {
        id,
      },
    });
  }

  async findPermissions(ids) {
    return prisma.permission.findMany({
      where: {
        id: {
          in: ids,
        },
        active: true,
      },
    });
  }

  async getRolePermissions(roleId) {
    return prisma.role.findUnique({
      where: {
        id: roleId,
      },
      include: {
        permissions: {
          include: {
            permission: true,
          },
          orderBy: {
            permission: {
              name: "asc",
            },
          },
        },
      },
    });
  }

  async replacePermissions(roleId, permissionIds) {

    return prisma.$transaction(async (tx) => {

      await tx.rolePermission.deleteMany({
        where: {
          roleId,
        },
      });

      if (permissionIds.length > 0) {

        await tx.rolePermission.createMany({
          data: permissionIds.map((permissionId) => ({
            roleId,
            permissionId,
          })),
          skipDuplicates: true,
        });

      }

    });

  }

  async getUserPermissions(userId) {
  return prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      role: {
        select: {
          id: true,
          name: true,
          description: true,
          active: true,
          permissions: {
            where: {
              permission: {
                active: true,
              },
            },
            include: {
              permission: {
                select: {
                  id: true,
                  name: true,
                  description: true,
                },
              },
            },
            orderBy: {
              permission: {
                name: "asc",
              },
            },
          },
        },
      },
    },
  });
}

}

export default new RolePermissionRepository();