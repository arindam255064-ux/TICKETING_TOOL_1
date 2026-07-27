import reportRepository from "../repositories/report.repository.js";

class ReportService {

  async getReports() {

    const tickets =
      await reportRepository.getTickets();

    const group = (items, key) => {

      const map = {};

      for (const item of items) {

        const value =
          item[key] ?? "Unknown";

        map[value] =
          (map[value] || 0) + 1;

      }

      return Object.entries(map).map(
        ([name, count]) => ({
          [key]: name,
          count,
        })
      );

    };

    const status =
      group(tickets, "status");

    const priority =
      group(tickets, "priority");

    const categories =
      group(tickets, "category");

    const teams = {};

    for (const ticket of tickets) {

      const name =
        ticket.assignedTeam?.name ??
        "Unassigned";

      teams[name] =
        (teams[name] || 0) + 1;

    }

    const teamReport =
      Object.entries(teams).map(
        ([team, count]) => ({
          team,
          count,
        })
      );

    const daily = {};

    for (const ticket of tickets) {

      const day =
        ticket.createdAt
          .toISOString()
          .slice(0, 10);

      daily[day] =
        (daily[day] || 0) + 1;

    }

    return {

      status,

      priority,

      teams: Object.entries(teams).map(
        ([team, count]) => ({
          team,
          count,
        })
      ),

      categories,

      daily: Object.entries(daily).map(
        ([day, count]) => ({
          day,
          count,
        })
      ),

    };

  }

  async getSlaReport() {

    const tickets =
      await reportRepository.getTickets();

    const total = tickets.length;

    const responseMet =
      tickets.filter(
        t =>
          t.firstResponseAt &&
          !t.responseSlaBreached
      ).length;

    const responseBreached =
      tickets.filter(
        t => t.responseSlaBreached
      ).length;

    const resolutionMet =
      tickets.filter(
        t =>
          t.resolvedAt &&
          !t.resolutionSlaBreached
      ).length;

    const resolutionBreached =
      tickets.filter(
        t =>
          t.resolutionSlaBreached
      ).length;

    const completed =
      responseMet +
      responseBreached;

    return {

      total,

      responseMet,

      responseBreached,

      resolutionMet,

      resolutionBreached,

      responseMetPercentage:
        completed
          ? Number(
              (
                responseMet /
                completed *
                100
              ).toFixed(2)
            )
          : 0,

      teamPerformance: [],

    };

  }

}

export default new ReportService();