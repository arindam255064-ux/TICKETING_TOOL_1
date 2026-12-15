
import prisma from "../prisma/client.js";

class ReportRepository {
  async getTickets(where = {}) {
  return prisma.ticket.findMany({
    where,
    include: {
      assignedTeam: {
        select: {
          name: true,
        },
      },
    },
  });
}

  async searchTickets(where, skip, take) {
    const [tickets, total] = await prisma.$transaction([
      prisma.ticket.findMany({
        where,
        skip,
        take,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          createdBy: {
            select: {
              id: true,
              name: true,
              email: true,
              employeeCode: true,
            },
          },
          assignedTeam: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      prisma.ticket.count({ where }),
    ]);

    return { tickets, total };
  }

  async getUserTicketCounts(where) {
    const totals = await prisma.ticket.groupBy({
      by: ["createdById"],
      where,
      _count: {
        _all: true,
      },
      orderBy: {
        _count: {
          createdById: "desc",
        },
      },
    });

    const categoryCounts = await prisma.ticket.groupBy({
      by: ["createdById", "category"],
      where,
      _count: {
        _all: true,
      },
    });

    const userIds = totals.map((item) => item.createdById);

    const users = await prisma.user.findMany({
      where: {
        id: {
          in: userIds,
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        employeeCode: true,
      },
    });

    const userMap = new Map(
      users.map((user) => [user.id, user])
    );

    const categoriesByUser = {};

    for (const item of categoryCounts) {
      const userId = item.createdById;
      const category = item.category || "Uncategorised";
      const count = item._count._all;

      if (!categoriesByUser[userId]) {
        categoriesByUser[userId] = [];
      }

      categoriesByUser[userId].push({
        category,
        count,
      });
    }

    return totals.map((item) => {
      const userId = item.createdById;
      const categories = (
        categoriesByUser[userId] || []
      ).sort((a, b) => b.count - a.count);

      return {
        user: userMap.get(userId) || {
          id: userId,
          name: "Unknown User",
          email: "",
          employeeCode: "",
        },
        totalTickets: item._count._all,
        mostFrequentCategory: categories[0] || null,
        categoryBreakdown: categories,
      };
    });
  }

  async getTicketActivities(where, skip, take) {
    const [activities, total] = await prisma.$transaction([
      prisma.ticketActivity.findMany({
        where,
        skip,
        take,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              employeeCode: true,
            },
          },
          ticket: {
            select: {
              id: true,
              ticketNumber: true,
              title: true,
              status: true,
              category: true,
              createdById: true,
              createdBy: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  employeeCode: true,
                },
              },
            },
          },
        },
      }),
      prisma.ticketActivity.count({ where }),
    ]);

    return { activities, total };
  }

  async getAuditLogs(where, skip, take) {
    const [logs, total] = await prisma.$transaction([
      prisma.auditLog.findMany({
        where,
        skip,
        take,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              employeeCode: true,
            },
          },
        },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return { logs, total };
  }


  async getAllTickets(where) {
    return prisma.ticket.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            employeeCode: true,
          },
        },
        assignedTeam: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async getAllTicketActivities(where) {
    return prisma.ticketActivity.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            employeeCode: true,
          },
        },
        ticket: {
          select: {
            id: true,
            ticketNumber: true,
            title: true,
            createdById: true,
            createdBy: {
              select: {
                id: true,
                name: true,
                employeeCode: true,
              },
            },
          },
        },
      },
    });
  }

  async getAllAuditLogs(where) {
    return prisma.auditLog.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            employeeCode: true,
          },
        },
      },
    });
  }


    async getSuperAdminAnalyticsData(ticketWhere, auditWhere) {
    const [tickets, auditLogs] = await prisma.$transaction([
      prisma.ticket.findMany({
        where: ticketWhere,
        select: {
          id: true,
          title: true,
          category: true,
          status: true,
          createdById: true,
          assignedTeamId: true,
          createdAt: true,
          firstResponseAt: true,
          resolvedAt: true,
          responseSlaBreached: true,
          resolutionSlaBreached: true,
          assignedTeam: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      prisma.auditLog.findMany({
        where: auditWhere,
        select: {
          id: true,
          actorId: true,
          action: true,
          entityType: true,
          entityId: true,
          details: true,
          createdAt: true,
        },
        orderBy: {
          createdAt: "asc",
        },
      }),
    ]);

    return { tickets, auditLogs };
  }

    async getUsersByIds(userIds) {
    return prisma.user.findMany({
      where: {
        id: {
          in: userIds,
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        employeeCode: true,
      },
    });
  }



  async getExecutiveDashboardData(from, to, now) {
    const dateFilter = {};

    if (from || to) {
      dateFilter.gte = from || undefined;
      dateFilter.lte = to || undefined;
    }

    const ticketDateFilter =
      Object.keys(dateFilter).length > 0
        ? {
            OR: [
              { createdAt: dateFilter },
              { resolvedAt: dateFilter },
            ],
          }
        : {};

    const [
      tickets,
      grievances,
      auditLogs,
    ] = await prisma.$transaction([
      prisma.ticket.findMany({
        select: {
          id: true,
          ticketNumber: true,
          title: true,
          status: true,
          priority: true,
          category: true,
          createdAt: true,
          resolvedAt: true,
          responseDueAt: true,
          resolutionDueAt: true,
          firstResponseAt: true,
          responseSlaBreached: true,
          resolutionSlaBreached: true,
          slaPausedAt: true,
          assignedTeamId: true,
          assignedTeam: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),

      prisma.grievance.groupBy({
        by: ["status"],
        where: dateFilter.createdAt
          ? { createdAt: dateFilter }
          : {},
        _count: { _all: true },
      }),

      prisma.auditLog.findMany({
        where: dateFilter.createdAt
          ? { createdAt: dateFilter }
          : {},
        select: {
          action: true,
          createdAt: true,
        },
      }),
    ]);

    const trendTickets = Object.keys(ticketDateFilter).length
      ? await prisma.ticket.findMany({
          where: ticketDateFilter,
          select: {
            createdAt: true,
            resolvedAt: true,
          },
        })
      : tickets.map((ticket) => ({
          createdAt: ticket.createdAt,
          resolvedAt: ticket.resolvedAt,
        }));

    return {
      tickets,
      trendTickets,
      grievances,
      auditLogs,
      now,
    };
  }


  async getTicketAgingData(where = {}) {
    return prisma.ticket.findMany({
      where: {
        ...where,
        status: {
          notIn: ["RESOLVED", "CLOSED", "CANCELLED"],
        },
      },
      select: {
        id: true,
        ticketNumber: true,
        title: true,
        status: true,
        priority: true,
        category: true,
        createdAt: true,
        slaPausedAt: true,
        responseDueAt: true,
        resolutionDueAt: true,
        assignedTeam: {
          select: {
            id: true,
            name: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            employeeCode: true,
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });
  }


  async getBacklogAnalysisData(from, to, now) {
    const startDate = from
      ? new Date(from)
      : new Date(now);

    if (!from) {
      startDate.setDate(startDate.getDate() - 29);
      startDate.setHours(0, 0, 0, 0);
    }

    const endDate = to ? new Date(to) : new Date(now);

    endDate.setHours(23, 59, 59, 999);

    const tickets = await prisma.ticket.findMany({
      where: {
        createdAt: {
          lte: endDate,
        },
      },
      select: {
        id: true,
        ticketNumber: true,
        title: true,
        status: true,
        priority: true,
        createdAt: true,
        resolvedAt: true,
        assignedTeamId: true,
        assignedTeam: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return {
      tickets,
      startDate,
      endDate,
    };
  }



async getReopenedTicketActivities(startDate, endDate) {
  return prisma.ticketActivity.findMany({
    where: {
      action: "STATUS_CHANGED",
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
    },
    include: {
      ticket: {
        select: {
          id: true,
          ticketNumber: true,
          title: true,
          priority: true,
          status: true,
          category: true,
          assignedTeam: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });
}


async getTicketStatusHistoryData(ticketWhere = {}) {
  const tickets = await prisma.ticket.findMany({
    where: ticketWhere,
    select: {
      id: true,
      ticketNumber: true,
      title: true,
      status: true,
      priority: true,
      category: true,
      createdAt: true,
      assignedTeam: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!tickets.length) {
    return { tickets: [], activities: [] };
  }

  const ticketIds = tickets.map((ticket) => ticket.id);

  const activities = await prisma.ticketActivity.findMany({
    where: {
      ticketId: {
        in: ticketIds,
      },
      action: "STATUS_CHANGED",
    },
    select: {
      ticketId: true,
      action: true,
      details: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  return { tickets, activities };
}



}

export default new ReportRepository();
