import prisma from "../prisma/client.js";

class DepartmentRepository {

  async findById(id) {
    return prisma.department.findUnique({
      where: {
        id,
      },
    });
  }

  async findByName(name) {
    return prisma.department.findFirst({
      where: {
        name: {
          equals: name,
          mode: "insensitive",
        },
      },
    });
  }

  async create(data) {
    return prisma.department.create({
      data,
    });
  }

  async update(id, data) {
    return prisma.department.update({
      where: {
        id,
      },
      data,
    });
  }

  async deactivate(id) {
    return prisma.department.update({
      where: {
        id,
      },
      data: {
        active: false,
      },
    });
  }

  async findAll() {
    return prisma.department.findMany({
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
            teams: true,
          },
        },
      },
    });
  }

  async getDetails(id) {
    return prisma.department.findUnique({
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
        },
        teams: {
          select: {
            id: true,
            name: true,
            active: true,
          },
        },
        _count: {
          select: {
            users: true,
            teams: true,
          },
        },
      },
    });
  }

  async findAll() {
  return prisma.department.findMany({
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
          teams: true,
        },
      },
    },
  });
}

async getDetails(id) {
  return prisma.department.findUnique({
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
      },
      teams: {
        select: {
          id: true,
          name: true,
          active: true,
        },
      },
      _count: {
        select: {
          users: true,
          teams: true,
        },
      },
    },
  });
}

async deactivate(id) {
  return prisma.department.update({
    where: {
      id,
    },
    data: {
      active: false,
    },
  });
}

}

export default new DepartmentRepository();