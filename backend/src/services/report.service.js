
import reportRepository from "../repositories/report.repository.js";

function getPagination(query = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(
    200,
    Math.max(1, Number.parseInt(query.limit, 10) || 50)
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
    take: limit,
  };
}

function getDateRange(query = {}) {
  const where = {};

  if (query.from) {
    const from = new Date(query.from);

    if (Number.isNaN(from.getTime())) {
      throw new Error("Invalid from date");
    }

    where.gte = from;
  }

  if (query.to) {
    const to = new Date(query.to);

    if (Number.isNaN(to.getTime())) {
      throw new Error("Invalid to date");
    }

    // Include the entire selected end date.
    if (/^\d{4}-\d{2}-\d{2}$/.test(query.to)) {
      to.setHours(23, 59, 59, 999);
    }

    where.lte = to;
  }

  return Object.keys(where).length ? where : undefined;
}

function buildTicketWhere(query = {}) {
  const where = {};

  if (query.ticketId) {
    where.id = {
      contains: query.ticketId.trim(),
      mode: "insensitive",
    };
  }

  if (query.ticketNumber) {
    where.ticketNumber = {
      contains: query.ticketNumber.trim(),
      mode: "insensitive",
    };
  }

  if (query.userId) {
    where.createdById = {
      contains: query.userId.trim(),
      mode: "insensitive",
    };
  }

  if (query.category) {
    where.category = query.category;
  }

  if (query.status) {
    where.status = query.status;
  }

  if (query.priority) {
    where.priority = query.priority;
  }

  if (query.teamId) {
    where.assignedTeamId = query.teamId;
  }

  const createdAt = getDateRange(query);

  if (createdAt) {
    where.createdAt = createdAt;
  }

  if (query.keyword?.trim()) {
    const keyword = query.keyword.trim();

    where.OR = [
      {
        id: {
          contains: keyword,
          mode: "insensitive",
        },
      },
      {
        ticketNumber: {
          contains: keyword,
          mode: "insensitive",
        },
      },
      {
        title: {
          contains: keyword,
          mode: "insensitive",
        },
      },
      {
        description: {
          contains: keyword,
          mode: "insensitive",
        },
      },
      {
        category: {
          contains: keyword,
          mode: "insensitive",
        },
      },
      {
        applicationName: {
          contains: keyword,
          mode: "insensitive",
        },
      },
      {
        createdBy: {
          is: {
            name: {
              contains: keyword,
              mode: "insensitive",
            },
          },
        },
      },
      {
        createdBy: {
          is: {
            email: {
              contains: keyword,
              mode: "insensitive",
            },
          },
        },
      },
      {
        createdBy: {
          is: {
            employeeCode: {
              contains: keyword,
              mode: "insensitive",
            },
          },
        },
      },
    ];
  }

  return where;
}

class ReportService {
  async getReports(query = {}) {
    const where = buildTicketWhere(query);
    const tickets = await reportRepository.getTickets(where);

    const group = (items, key) => {
      const map = {};

      for (const item of items) {
        const value = item[key] ?? "Unknown";
        map[value] = (map[value] || 0) + 1;
      }

      return Object.entries(map).map(([name, count]) => ({
        [key]: name,
        count,
      }));
    };

    const teams = {};

    for (const ticket of tickets) {
      const name = ticket.assignedTeam?.name ?? "Unassigned";
      teams[name] = (teams[name] || 0) + 1;
    }

    const daily = {};

    for (const ticket of tickets) {
      const day = ticket.createdAt.toISOString().slice(0, 10);
      daily[day] = (daily[day] || 0) + 1;
    }

    return {
      status: group(tickets, "status"),
      priority: group(tickets, "priority"),
      categories: group(tickets, "category"),
      teams: Object.entries(teams).map(([team, count]) => ({
        team,
        count,
      })),
      daily: Object.entries(daily)
        .map(([day, count]) => ({ day, count }))
        .sort((a, b) => a.day.localeCompare(b.day)),
    };
  }

  async getSlaReport(query = {}) {
    const where = buildTicketWhere(query);
    const tickets = await reportRepository.getTickets(where);

    const total = tickets.length;

    const responseMet = tickets.filter(
      (ticket) =>
        ticket.firstResponseAt &&
        !ticket.responseSlaBreached
    ).length;

    const responseBreached = tickets.filter(
      (ticket) => ticket.responseSlaBreached
    ).length;

    const resolutionMet = tickets.filter(
      (ticket) =>
        ticket.resolvedAt &&
        !ticket.resolutionSlaBreached
    ).length;

    const resolutionBreached = tickets.filter(
      (ticket) => ticket.resolutionSlaBreached
    ).length;

    const completed = responseMet + responseBreached;

    return {
      total,
      responseMet,
      responseBreached,
      resolutionMet,
      resolutionBreached,
      responseMetPercentage: completed
        ? Number(((responseMet / completed) * 100).toFixed(2))
        : 0,
      teamPerformance: [],
    };
  }

  // TICKET AGING ANALYTICS
  async getTicketAging(query = {}) {
    const where = buildTicketWhere(query);

    // This report always includes unresolved tickets,
    // regardless of the status filter supplied by the UI.
    delete where.status;

    const tickets = await reportRepository.getTicketAgingData(where);
    const now = new Date();

    const buckets = [
      { label: "0–2 days", min: 0, max: 2 },
      { label: "3–7 days", min: 3, max: 7 },
      { label: "8–14 days", min: 8, max: 14 },
      { label: "15–30 days", min: 15, max: 30 },
      { label: "Over 30 days", min: 31, max: Infinity },
    ];

    const enrichedTickets = tickets.map((ticket) => {
      const createdAt = new Date(ticket.createdAt);

      const ageDays = Math.max(
        0,
        Math.floor(
          (now.getTime() - createdAt.getTime()) /
            (1000 * 60 * 60 * 24)
        )
      );

      const bucket = buckets.find(
        (item) => ageDays >= item.min && ageDays <= item.max
      );

      return {
        ...ticket,
        ageDays,
        agingBucket: bucket?.label || "Unknown",
      };
    });

    const bucketSummary = buckets.map((bucket) => ({
      bucket: bucket.label,
      count: enrichedTickets.filter(
        (ticket) => ticket.agingBucket === bucket.label
      ).length,
    }));

    const prioritySummary = [
      "CRITICAL",
      "HIGH",
      "MEDIUM",
      "LOW",
    ].map((priority) => ({
      priority,
      count: enrichedTickets.filter(
        (ticket) => ticket.priority === priority
      ).length,
    }));

    return {
      totalUnresolved: enrichedTickets.length,

      averageAgeDays: enrichedTickets.length
        ? Number(
            (
              enrichedTickets.reduce(
                (sum, ticket) => sum + ticket.ageDays,
                0
              ) / enrichedTickets.length
            ).toFixed(1)
          )
        : 0,

      bucketSummary,
      prioritySummary,
      tickets: enrichedTickets,
    };
  }


  // BACKLOG ANALYTICS
  async getBacklogAnalysis(query = {}) {
    const dateRange = getDateRange(query);

    const from = dateRange?.gte;
    const to = dateRange?.lte;
    const now = new Date();

    const {
      tickets = [],
      startDate,
      endDate,
    } = await reportRepository.getBacklogAnalysisData(
      from,
      to,
      now
    );

    const start = new Date(startDate);
    const end = new Date(endDate);

    // Use daily snapshots, including both selected dates.
    const dailyTrend = [];

    const dateCursor = new Date(start);
    dateCursor.setHours(0, 0, 0, 0);

    const finalDate = new Date(end);
    finalDate.setHours(0, 0, 0, 0);

    while (dateCursor <= finalDate) {
      const snapshotDate = new Date(dateCursor);
      snapshotDate.setHours(23, 59, 59, 999);

      const createdCount = tickets.filter((ticket) => {
        const createdAt = new Date(ticket.createdAt);
        return (
          createdAt >= dateCursor &&
          createdAt <= snapshotDate
        );
      }).length;

      const resolvedCount = tickets.filter((ticket) => {
        if (!ticket.resolvedAt) return false;

        const resolvedAt = new Date(ticket.resolvedAt);
        return (
          resolvedAt >= dateCursor &&
          resolvedAt <= snapshotDate
        );
      }).length;

      const backlogCount = tickets.filter((ticket) => {
        if (ticket.status === "CANCELLED") return false;

        const createdAt = new Date(ticket.createdAt);

        if (createdAt > snapshotDate) return false;

        if (ticket.resolvedAt) {
          return new Date(ticket.resolvedAt) > snapshotDate;
        }

        return !["RESOLVED", "CLOSED"].includes(ticket.status);
      }).length;

      dailyTrend.push({
        date: dateCursor.toISOString().slice(0, 10),
        created: createdCount,
        resolved: resolvedCount,
        backlog: backlogCount,
      });

      dateCursor.setDate(dateCursor.getDate() + 1);
    }

    const currentBacklog = tickets.filter(
      (ticket) =>
        !["RESOLVED", "CLOSED", "CANCELLED"].includes(ticket.status)
    ).length;

    const createdInPeriod = dailyTrend.reduce(
      (sum, day) => sum + day.created,
      0
    );

    const resolvedInPeriod = dailyTrend.reduce(
      (sum, day) => sum + day.resolved,
      0
    );

    return {
      currentBacklog,
      createdInPeriod,
      resolvedInPeriod,
      netChange: createdInPeriod - resolvedInPeriod,
      dailyTrend,
    };
  }


  async searchTickets(query) {
    const where = buildTicketWhere(query);
    const pagination = getPagination(query);

    const result = await reportRepository.searchTickets(
      where,
      pagination.skip,
      pagination.take
    );

    return {
      ...result,
      page: pagination.page,
      limit: pagination.limit,
      totalPages: Math.ceil(result.total / pagination.limit),
    };
  }

  async getUserAnalytics(query) {
    const where = buildTicketWhere(query);

    return reportRepository.getUserTicketCounts(where);
  }

  async getTicketActivities(query) {
    const pagination = getPagination(query);
    const ticketWhere = buildTicketWhere(query);
    const where = {};

    if (query.userId) {
      where.userId = query.userId;
    }

    if (query.action) {
      where.action = {
        contains: query.action.trim(),
        mode: "insensitive",
      };
    }

    const createdAt = getDateRange(query);

    if (createdAt) {
      where.createdAt = createdAt;
    }

    if (Object.keys(ticketWhere).length) {
      where.ticket = {
        is: ticketWhere,
      };
    }

    const result = await reportRepository.getTicketActivities(
      where,
      pagination.skip,
      pagination.take
    );

    return {
      ...result,
      page: pagination.page,
      limit: pagination.limit,
      totalPages: Math.ceil(result.total / pagination.limit),
    };
  }

  async getAuditLogs(query) {
    const pagination = getPagination(query);
    const where = {};

    if (query.userId) {
      where.actorId = query.userId;
    }

    if (query.action) {
      where.action = {
        contains: query.action.trim(),
        mode: "insensitive",
      };
    }

    if (query.entityType) {
      where.entityType = {
        equals: query.entityType,
        mode: "insensitive",
      };
    }

    if (query.entityId) {
      where.entityId = {
        contains: query.entityId.trim(),
        mode: "insensitive",
      };
    }

    if (query.keyword?.trim()) {
      const keyword = query.keyword.trim();

      where.OR = [
        {
          action: {
            contains: keyword,
            mode: "insensitive",
          },
        },
        {
          entityType: {
            contains: keyword,
            mode: "insensitive",
          },
        },
        {
          entityId: {
            contains: keyword,
            mode: "insensitive",
          },
        },
        {
          details: {
            contains: keyword,
            mode: "insensitive",
          },
        },
        {
          user: {
            is: {
              name: {
                contains: keyword,
                mode: "insensitive",
              },
            },
          },
        },
        {
          user: {
            is: {
              email: {
                contains: keyword,
                mode: "insensitive",
              },
            },
          },
        },
      ];
    }

    const createdAt = getDateRange(query);

    if (createdAt) {
      where.createdAt = createdAt;
    }

    const result = await reportRepository.getAuditLogs(
      where,
      pagination.skip,
      pagination.take
    );

    return {
      ...result,
      page: pagination.page,
      limit: pagination.limit,
      totalPages: Math.ceil(result.total / pagination.limit),
    };
  }

  async exportTickets(query) {
    const where = buildTicketWhere(query);
    return reportRepository.getAllTickets(where);
  }

  async exportUserAnalytics(query) {
    const users = await this.getUserAnalytics(query);

    return users.map((item) => ({
      userId: item.user.id,
      employeeCode: item.user.employeeCode,
      employeeName: item.user.name,
      email: item.user.email,
      totalTickets: item.totalTickets,
      mostFrequentCategory:
        item.mostFrequentCategory?.category || "",
      mostFrequentCategoryCount:
        item.mostFrequentCategory?.count || 0,
      categoryBreakdown: item.categoryBreakdown
        .map((category) => `${category.category}: ${category.count}`)
        .join("; "),
    }));
  }

  async exportTicketActivities(query) {
    const ticketWhere = buildTicketWhere(query);
    const where = {};

    if (query.userId) {
      where.userId = query.userId;
    }

    if (query.action?.trim()) {
      where.action = {
        contains: query.action.trim(),
        mode: "insensitive",
      };
    }

    const createdAt = getDateRange(query);

    if (createdAt) {
      where.createdAt = createdAt;
    }

    if (Object.keys(ticketWhere).length) {
      where.ticket = {
        is: ticketWhere,
      };
    }

    return reportRepository.getAllTicketActivities(where);
  }

  async exportAuditLogs(query) {
    const pagination = getPagination(query);
    const where = {};

    if (query.userId) {
      where.actorId = query.userId;
    }

    if (query.action?.trim()) {
      where.action = {
        contains: query.action.trim(),
        mode: "insensitive",
      };
    }

    if (query.entityType) {
      where.entityType = {
        equals: query.entityType,
        mode: "insensitive",
      };
    }

    if (query.entityId) {
      where.entityId = {
        contains: query.entityId.trim(),
        mode: "insensitive",
      };
    }

    if (query.keyword?.trim()) {
      const keyword = query.keyword.trim();

      where.OR = [
        { action: { contains: keyword, mode: "insensitive" } },
        { entityType: { contains: keyword, mode: "insensitive" } },
        { entityId: { contains: keyword, mode: "insensitive" } },
        { details: { contains: keyword, mode: "insensitive" } },
        {
          user: {
            is: {
              name: { contains: keyword, mode: "insensitive" },
            },
          },
        },
        {
          user: {
            is: {
              email: { contains: keyword, mode: "insensitive" },
            },
          },
        },
      ];
    }

    const createdAt = getDateRange(query);

    if (createdAt) {
      where.createdAt = createdAt;
    }

    return reportRepository.getAllAuditLogs(where);
  }

  async getSuperAdminAnalytics(query = {}) {
    const ticketWhere = buildTicketWhere(query);
    const createdAt = getDateRange(query);
    const auditWhere = createdAt ? { createdAt } : {};

    const { tickets, auditLogs } =
      await reportRepository.getSuperAdminAnalyticsData(
        ticketWhere,
        auditWhere
      );

    const increment = (map, key) => {
      const label = key || "Uncategorised";
      map[label] = (map[label] || 0) + 1;
    };

    // USER ANALYTICS
    const users = new Map();

    for (const ticket of tickets) {
      if (!users.has(ticket.createdById)) {
        users.set(ticket.createdById, {
          userId: ticket.createdById,
          totalTickets: 0,
          categories: {},
          subjects: {},
        });
      }

      const user = users.get(ticket.createdById);
      user.totalTickets += 1;

      increment(user.categories, ticket.category);
      increment(user.subjects, ticket.title);
    }

    const userAnalytics = [...users.values()]
      .map((user) => {
        const categoryBreakdown = Object.entries(user.categories)
          .map(([category, count]) => ({ category, count }))
          .sort((a, b) => b.count - a.count);

        const subjectBreakdown = Object.entries(user.subjects)
          .map(([subject, count]) => ({ subject, count }))
          .sort((a, b) => b.count - a.count);

        return {
          ...user,
          mostFrequentCategory: categoryBreakdown[0] || null,
          categoryBreakdown,
          mostFrequentSubject: subjectBreakdown[0] || null,
          subjectBreakdown,
        };
      })
      .sort((a, b) => b.totalTickets - a.totalTickets);

    const userIds = userAnalytics.map((user) => user.userId);

    const userRecords = userIds.length
      ? await reportRepository.getUsersByIds(userIds)
      : [];

    const userMap = new Map(
      userRecords.map((user) => [user.id, user])
    );

    const enrichedUsers = userAnalytics.map((user) => ({
      ...user,
      user: userMap.get(user.userId) || {
        id: user.userId,
        name: "Unknown User",
        email: "",
        employeeCode: "",
      },
    }));

    // TEAM ANALYTICS
    const teamMap = new Map();

    for (const ticket of tickets) {
      const teamId = ticket.assignedTeamId || "UNASSIGNED";
      const teamName = ticket.assignedTeam?.name || "Unassigned";

      if (!teamMap.has(teamId)) {
        teamMap.set(teamId, {
          teamId,
          team: teamName,
          assignedTickets: 0,
          escalationEvents: 0,
          escalatedTickets: 0,
        });
      }

      teamMap.get(teamId).assignedTickets += 1;
    }

    // AUDIT AND ESCALATION ANALYTICS
    const actionCounts = {};
    const escalationTicketIds = new Set();
    const escalationEventsByTeam = {};

    const escalatedTicketIdsByTeam = new Map();
    const teamNamesById = new Map();

    const escalationDaily = {};
    const slaDaily = {};

    let loginEvents = 0;
    let escalationEvents = 0;
    let responseBreachEvents = 0;
    let resolutionBreachEvents = 0;

    for (const log of auditLogs) {
      increment(actionCounts, log.action);

      if (String(log.action).toUpperCase().includes("LOGIN")) {
        loginEvents += 1;
      }

      let details = {};

      try {
        details = log.details ? JSON.parse(log.details) : {};
      } catch {
        details = {};
      }

      const action = String(log.action || "").toUpperCase();
      const day = log.createdAt.toISOString().slice(0, 10);

      if (action === "AUTO_ESCALATION") {
        escalationEvents += 1;

        if (log.entityId) {
          escalationTicketIds.add(log.entityId);
        }

        escalationDaily[day] = (escalationDaily[day] || 0) + 1;

        const teamId = details.assignedTeamId || "UNASSIGNED";

        escalationEventsByTeam[teamId] =
          (escalationEventsByTeam[teamId] || 0) + 1;

        if (details.assignedTeamName) {
          teamNamesById.set(teamId, details.assignedTeamName);
        }

        if (!escalatedTicketIdsByTeam.has(teamId)) {
          escalatedTicketIdsByTeam.set(teamId, new Set());
        }

        if (log.entityId) {
          escalatedTicketIdsByTeam.get(teamId).add(log.entityId);
        }
      }

      if (
        action === "RESPONSE_SLA_BREACHED" ||
        action === "RESOLUTION_SLA_BREACHED"
      ) {
        if (action === "RESPONSE_SLA_BREACHED") {
          responseBreachEvents += 1;
        } else {
          resolutionBreachEvents += 1;
        }

        if (!slaDaily[day]) {
          slaDaily[day] = {
            day,
            responseBreaches: 0,
            resolutionBreaches: 0,
          };
        }

        if (action === "RESPONSE_SLA_BREACHED") {
          slaDaily[day].responseBreaches += 1;
        } else {
          slaDaily[day].resolutionBreaches += 1;
        }
      }
    }

    // Merge escalation event counts and distinct ticket counts into teams.
    for (const [teamId, count] of Object.entries(escalationEventsByTeam)) {
      if (!teamMap.has(teamId)) {
        teamMap.set(teamId, {
          teamId,
          team:
            teamNamesById.get(teamId) ||
            (teamId === "UNASSIGNED" ? "Unassigned" : "Team"),
          assignedTickets: 0,
          escalationEvents: 0,
          escalatedTickets: 0,
        });
      }

      const team = teamMap.get(teamId);

      team.escalationEvents = count;
      team.escalatedTickets =
        escalatedTicketIdsByTeam.get(teamId)?.size || 0;
    }

    const teamAnalytics = [...teamMap.values()];

    // SLA ANALYTICS
    const totalTickets = tickets.length;

    const responseMet = tickets.filter(
      (ticket) => ticket.firstResponseAt && !ticket.responseSlaBreached
    ).length;

    const responseBreached = tickets.filter(
      (ticket) => ticket.responseSlaBreached
    ).length;

    const resolutionMet = tickets.filter(
      (ticket) => ticket.resolvedAt && !ticket.resolutionSlaBreached
    ).length;

    const resolutionBreached = tickets.filter(
      (ticket) => ticket.resolutionSlaBreached
    ).length;

    const responseEvaluated = responseMet + responseBreached;
    const resolutionEvaluated = resolutionMet + resolutionBreached;

    return {
      userAnalytics: enrichedUsers,
      teamAnalytics,
      slaAnalytics: {
        totalTickets,
        responseMet,
        responseBreached,
        responseCompliancePercentage: responseEvaluated
          ? Number(((responseMet / responseEvaluated) * 100).toFixed(2))
          : 0,
        resolutionMet,
        resolutionBreached,
        resolutionCompliancePercentage: resolutionEvaluated
          ? Number(((resolutionMet / resolutionEvaluated) * 100).toFixed(2))
          : 0,
        responseBreachEvents,
        resolutionBreachEvents,
        daily: Object.values(slaDaily).sort((a, b) =>
          a.day.localeCompare(b.day)
        ),
      },
      auditAnalytics: {
        totalEvents: auditLogs.length,
        loginEvents,
        escalationEvents,
        distinctTicketsEscalated: escalationTicketIds.size,
        actionBreakdown: Object.entries(actionCounts)
          .map(([action, count]) => ({ action, count }))
          .sort((a, b) => b.count - a.count),
        escalationDaily: Object.entries(escalationDaily)
          .map(([day, count]) => ({ day, count }))
          .sort((a, b) => a.day.localeCompare(b.day)),
      },
    };
  }

  async getExecutiveDashboard(query = {}) {
    const dateRange = getDateRange(query);

    const from = dateRange?.gte;
    const to = dateRange?.lte;
    const now = new Date();

    const data = await reportRepository.getExecutiveDashboardData(
      from,
      to,
      now
    );

    const {
      tickets = [],
      trendTickets = [],
      grievances = [],
      auditLogs = [],
    } = data;

    const calculateCompliance = (met, evaluated) => {
      const safeMet = Number(met) || 0;
      const safeEvaluated = Number(evaluated) || 0;

      if (
        !Number.isFinite(safeMet) ||
        !Number.isFinite(safeEvaluated) ||
        safeEvaluated <= 0
      ) {
        return 0;
      }

      return Number(
        ((safeMet / safeEvaluated) * 100).toFixed(2)
      );
    };

    const activeTickets = tickets.filter(
      (ticket) =>
        !["RESOLVED", "CLOSED", "CANCELLED"].includes(ticket.status)
    );

    const openTickets = activeTickets.length;

    const isOverdue = (ticket) =>
      ticket.resolutionDueAt &&
      new Date(ticket.resolutionDueAt) < now &&
      !ticket.slaPausedAt;

    const overdueTickets = activeTickets.filter(isOverdue).length;

    const unassignedTickets = activeTickets.filter(
      (ticket) => !ticket.assignedTeamId
    ).length;

    const createdToday = tickets.filter((ticket) => {
      const date = new Date(ticket.createdAt);
      return date.toDateString() === now.toDateString();
    }).length;

    const resolvedToday = tickets.filter((ticket) => {
      if (!ticket.resolvedAt) return false;

      return (
        new Date(ticket.resolvedAt).toDateString() ===
        now.toDateString()
      );
    }).length;

    // Response SLA
    const responseEvaluated = tickets.filter(
      (ticket) =>
        Boolean(ticket.firstResponseAt) ||
        Boolean(ticket.responseSlaBreached)
    );

    const responseMet = responseEvaluated.filter(
      (ticket) => !ticket.responseSlaBreached
    ).length;

    // Resolution SLA
    const resolutionEvaluated = tickets.filter(
      (ticket) =>
        Boolean(ticket.resolvedAt) ||
        Boolean(ticket.resolutionSlaBreached)
    );

    const resolutionMet = resolutionEvaluated.filter(
      (ticket) => !ticket.resolutionSlaBreached
    ).length;

    const teamMap = new Map();

    for (const ticket of activeTickets) {
      const teamId = ticket.assignedTeamId || "UNASSIGNED";
      const teamName = ticket.assignedTeam?.name || "Unassigned";

      if (!teamMap.has(teamId)) {
        teamMap.set(teamId, {
          teamId,
          team: teamName,
          activeTickets: 0,
          overdueTickets: 0,
          criticalTickets: 0,
        });
      }

      const team = teamMap.get(teamId);
      team.activeTickets += 1;

      if (isOverdue(ticket)) {
        team.overdueTickets += 1;
      }

      if (ticket.priority === "CRITICAL") {
        team.criticalTickets += 1;
      }
    }

    const dailyMap = new Map();

    const addDaily = (date, field) => {
      if (!date) return;

      const day = new Date(date).toISOString().slice(0, 10);

      if (!dailyMap.has(day)) {
        dailyMap.set(day, {
          day,
          created: 0,
          resolved: 0,
        });
      }

      dailyMap.get(day)[field] += 1;
    };

    for (const ticket of trendTickets) {
      addDaily(ticket.createdAt, "created");
      addDaily(ticket.resolvedAt, "resolved");
    }

    const actionCounts = {};

    for (const log of auditLogs) {
      const action = log.action || "UNKNOWN";
      actionCounts[action] = (actionCounts[action] || 0) + 1;
    }

    const grievanceTotal = grievances.reduce(
      (sum, item) => sum + (Number(item._count?._all) || 0),
      0
    );

    const grievanceByStatus = grievances.map((item) => ({
      status: item.status,
      count: Number(item._count?._all) || 0,
    }));

    return {
      kpis: {
        totalTickets: tickets.length,
        openTickets,
        overdueTickets,
        unassignedTickets,
        createdToday,
        resolvedToday,

        responseCompliance: calculateCompliance(
          responseMet,
          responseEvaluated.length
        ),

        resolutionCompliance: calculateCompliance(
          resolutionMet,
          resolutionEvaluated.length
        ),
      },

      ticketTrend: [...dailyMap.values()].sort(
        (a, b) => a.day.localeCompare(b.day)
      ),

      teamPerformance: [...teamMap.values()].sort(
        (a, b) => b.activeTickets - a.activeTickets
      ),

      grievanceAnalytics: {
        total: grievanceTotal,
        byStatus: grievanceByStatus,
      },

      securityAnalytics: {
        totalAuditEvents: auditLogs.length,
        loginEvents: auditLogs.filter((log) =>
          String(log.action || "").toUpperCase().includes("LOGIN")
        ).length,
        actionBreakdown: Object.entries(actionCounts)
          .map(([action, count]) => ({ action, count }))
          .sort((a, b) => b.count - a.count),
      },
    };
  }



async getReopenedTickets(query = {}) {
  const now = new Date();

  const startDate = query.from
    ? new Date(query.from)
    : new Date(now);

  if (!query.from) {
    startDate.setDate(startDate.getDate() - 29);
    startDate.setHours(0, 0, 0, 0);
  }

  const endDate = query.to
    ? new Date(query.to)
    : new Date(now);

  if (query.to) {
    endDate.setHours(23, 59, 59, 999);
  }

  if (
    Number.isNaN(startDate.getTime()) ||
    Number.isNaN(endDate.getTime()) ||
    startDate > endDate
  ) {
    throw new Error("Invalid date range");
  }

  const activities =
    await reportRepository.getReopenedTicketActivities(
      startDate,
      endDate
    );

  const reopenedActivities = [];
  const resolvedTicketIds = new Set();

  for (const activity of activities) {
    let details = {};

    try {
      details =
        typeof activity.details === "string"
          ? JSON.parse(activity.details)
          : activity.details || {};
    } catch {
      continue;
    }

    const from = details.from;
    const to = details.to;

    if (["RESOLVED", "CLOSED"].includes(to)) {
      resolvedTicketIds.add(activity.ticketId);
    }

    if (
      ["RESOLVED", "CLOSED"].includes(from) &&
      ["OPEN", "ASSIGNED", "IN_PROGRESS"].includes(to)
    ) {
      reopenedActivities.push({
        ticketId: activity.ticketId,
        ticketNumber: activity.ticket?.ticketNumber,
        title: activity.ticket?.title,
        priority: activity.ticket?.priority,
        category: activity.ticket?.category,
        currentStatus: activity.ticket?.status,
        team: activity.ticket?.assignedTeam?.name || "Unassigned",
        previousStatus: from,
        newStatus: to,
        reopenedAt: activity.createdAt,
      });
    }
  }

  const distinctReopenedTicketIds = new Set(
    reopenedActivities.map((item) => item.ticketId)
  );

  const totalReopenedEvents = reopenedActivities.length;
  const totalReopenedTickets = distinctReopenedTicketIds.size;
  const totalResolvedTickets = resolvedTicketIds.size;

  const reopeningRate = totalResolvedTickets
    ? (totalReopenedTickets / totalResolvedTickets) * 100
    : 0;

  const trendMap = {};

  for (const item of reopenedActivities) {
    const date = new Date(item.reopenedAt)
      .toISOString()
      .slice(0, 10);

    trendMap[date] = (trendMap[date] || 0) + 1;
  }

  const dailyTrend = [];

  const current = new Date(startDate);
  current.setHours(0, 0, 0, 0);

  const lastDay = new Date(endDate);
  lastDay.setHours(0, 0, 0, 0);

  while (current <= lastDay) {
    const date = current.toISOString().slice(0, 10);

    dailyTrend.push({
      date,
      reopened: trendMap[date] || 0,
    });

    current.setDate(current.getDate() + 1);
  }

  return {
    totalReopenedEvents,
    totalReopenedTickets,
    totalResolvedTickets,
    reopeningRate: Number(reopeningRate.toFixed(2)),
    dailyTrend,
    tickets: reopenedActivities.sort(
      (a, b) =>
        new Date(b.reopenedAt) - new Date(a.reopenedAt)
    ),
  };
}


async getTimeInStatus(query = {}) {
  const where = buildTicketWhere(query);

  const { tickets = [], activities = [] } =
    await reportRepository.getTicketStatusHistoryData(where);

  const now = new Date();

  const statuses = [
    "OPEN",
    "ASSIGNED",
    "IN_PROGRESS",
    "ON_HOLD",
    "RESOLVED",
    "CLOSED",
    "CANCELLED",
  ];

  const statusTotals = Object.fromEntries(
    statuses.map((status) => [
      status,
      {
        status,
        totalMilliseconds: 0,
        ticketCount: 0,
        durations: [],
      },
    ])
  );

  const activitiesByTicket = new Map();

  for (const activity of activities) {
    if (!activitiesByTicket.has(activity.ticketId)) {
      activitiesByTicket.set(activity.ticketId, []);
    }

    activitiesByTicket.get(activity.ticketId).push(activity);
  }

  const ticketDetails = [];

  for (const ticket of tickets) {
    const history = activitiesByTicket.get(ticket.id) || [];

    let currentStatus = "OPEN";
    let lastChangedAt = new Date(ticket.createdAt);

    const ticketDurations = {};

    const addDuration = (status, start, end) => {
      if (!statusTotals[status]) return;

      const duration = Math.max(
        0,
        new Date(end).getTime() - new Date(start).getTime()
      );

      statusTotals[status].totalMilliseconds += duration;

      ticketDurations[status] =
        (ticketDurations[status] || 0) + duration;
    };

    for (const activity of history) {
      let details = {};

      try {
        details =
          typeof activity.details === "string"
            ? JSON.parse(activity.details)
            : activity.details || {};
      } catch {
        continue;
      }

      const from = details.from;
      const to = details.to;
      const changedAt = new Date(activity.createdAt);

      if (
        !statuses.includes(from) ||
        !statuses.includes(to) ||
        Number.isNaN(changedAt.getTime()) ||
        changedAt < lastChangedAt
      ) {
        continue;
      }

      if (currentStatus !== from) {
        currentStatus = from;
      }

      addDuration(currentStatus, lastChangedAt, changedAt);

      currentStatus = to;
      lastChangedAt = changedAt;
    }

    addDuration(currentStatus, lastChangedAt, now);

    for (const status of statuses) {
      const duration = ticketDurations[status] || 0;

      if (duration > 0) {
        statusTotals[status].ticketCount += 1;
        statusTotals[status].durations.push(duration);
      }
    }

    const totalMilliseconds = Object.values(ticketDurations)
      .reduce((sum, value) => sum + value, 0);

    const longestStatus = Object.entries(ticketDurations)
      .sort((a, b) => b[1] - a[1])[0];

    ticketDetails.push({
      ticketId: ticket.id,
      ticketNumber: ticket.ticketNumber,
      title: ticket.title,
      currentStatus: ticket.status,
      priority: ticket.priority,
      category: ticket.category,
      team: ticket.assignedTeam?.name || "Unassigned",
      totalDays: Number(
        (totalMilliseconds / 86400000).toFixed(2)
      ),
      longestStatus: longestStatus?.[0] || ticket.status,
      longestStatusDays: Number(
        ((longestStatus?.[1] || 0) / 86400000).toFixed(2)
      ),
      statusDurations: Object.fromEntries(
        statuses.map((status) => [
          status,
          Number(
            ((ticketDurations[status] || 0) / 86400000).toFixed(2)
          ),
        ])
      ),
    });
  }

  const statusSummary = statuses.map((status) => {
    const item = statusTotals[status];

    const averageMilliseconds = item.ticketCount
      ? item.totalMilliseconds / item.ticketCount
      : 0;

    return {
      status,
      ticketCount: item.ticketCount,
      totalDays: Number(
        (item.totalMilliseconds / 86400000).toFixed(2)
      ),
      averageDays: Number(
        (averageMilliseconds / 86400000).toFixed(2)
      ),
    };
  });

  return {
    totalTickets: tickets.length,
    statusSummary,
    tickets: ticketDetails.sort(
      (a, b) => b.totalDays - a.totalDays
    ),
  };
}


}

export default new ReportService();
