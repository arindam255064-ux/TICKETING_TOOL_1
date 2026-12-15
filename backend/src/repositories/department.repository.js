import prisma from "../prisma/client.js";

class DepartmentRepository {

  // --------------------------------------------------
  // Find department by ID
  // --------------------------------------------------
  async findById(id) {
    return prisma.department.findUnique({
      where: {
        id,
      },
    });
  }


  // --------------------------------------------------
  // Find department by name
  // --------------------------------------------------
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


  // --------------------------------------------------
  // Create department
  // --------------------------------------------------
  async create(data) {
    return prisma.department.create({
      data,
    });
  }


  // --------------------------------------------------
  // Update department
  // --------------------------------------------------
  async update(id, data) {
    return prisma.department.update({
      where: {
        id,
      },
      data,
    });
  }


  // --------------------------------------------------
  // Deactivate department
  // --------------------------------------------------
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


  // --------------------------------------------------
  // Activate department
  // --------------------------------------------------
  async activate(id) {
    return prisma.department.update({
      where: {
        id,
      },
      data: {
        active: true,
      },
    });
  }


  // --------------------------------------------------
  // Get ALL departments for admin
  // Includes active + inactive
  // --------------------------------------------------
  async findAll() {

  return prisma.department.findMany({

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


  // --------------------------------------------------
  // Get department details
  // --------------------------------------------------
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
          status: true,

          role: {
            select: {
              id: true,
              name: true,
            },
          },

          team: {
            select: {
              id: true,
              name: true,
              active: true,
            },
          },
        },
      },

      teams: {
        select: {
          id: true,
          name: true,
          active: true,
        },

        orderBy: {
          name: "asc",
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

}


export default new DepartmentRepository();