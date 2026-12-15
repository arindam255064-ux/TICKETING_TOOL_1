
import reportService from "../services/report.service.js";
import { toCsv } from "../utils/csv.js";

function handleError(res, error, message) {
  console.error(message, error);

  if (
    error.message?.startsWith("Invalid from date") ||
    error.message?.startsWith("Invalid to date")
  ) {
    return res.status(400).json({
      message: error.message,
    });
  }

  return res.status(500).json({
    message,
  });
}

export const getReports = async (req, res) => {
  try {
    return res.json(await reportService.getReports(req.query));
  } catch (e) {
    return handleError(res, e, "Unable to load reports");
  }
};

export const getSlaReport = async (req, res) => {
  try {
    return res.json(await reportService.getSlaReport(req.query));
  } catch (e) {
    return handleError(res, e, "Unable to load SLA report");
  }
};

export const searchTickets = async (req, res) => {
  try {
    const result = await reportService.searchTickets(req.query);
    return res.json(result);
  } catch (error) {
    return handleError(res, error, "Unable to search tickets");
  }
};

export const getUserAnalytics = async (req, res) => {
  try {
    const result = await reportService.getUserAnalytics(req.query);
    return res.json({
      users: result,
    });
  } catch (error) {
    return handleError(res, error, "Unable to load user analytics");
  }
};

export const getTicketActivities = async (req, res) => {
  try {
    const result = await reportService.getTicketActivities(req.query);
    return res.json(result);
  } catch (error) {
    return handleError(res, error, "Unable to load ticket activities");
  }
};

export const getAuditLogs = async (req, res) => {
  try {
    const result = await reportService.getAuditLogs(req.query);
    return res.json(result);
  } catch (error) {
    return handleError(res, error, "Unable to load audit logs");
  }
};


function sendCsv(res, filename, rows, columns) {
  const csv = toCsv(rows, columns);

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${filename}"`
  );

  return res.send("\uFEFF" + csv);
}

export const exportTickets = async (req, res) => {
  try {
    const tickets = await reportService.exportTickets(req.query);

    const rows = tickets.map((ticket) => ({
      ...ticket,
      creatorName: ticket.createdBy?.name,
      creatorEmail: ticket.createdBy?.email,
      employeeCode: ticket.createdBy?.employeeCode,
      teamName: ticket.assignedTeam?.name,
    }));

    return sendCsv(res, "ticket-report.csv", rows, [
      { label: "Ticket ID", value: (r) => r.id },
      { label: "Ticket Number", value: (r) => r.ticketNumber },
      { label: "Title", value: (r) => r.title },
      { label: "Description", value: (r) => r.description },
      { label: "Category", value: (r) => r.category },
      { label: "Priority", value: (r) => r.priority },
      { label: "Status", value: (r) => r.status },
      { label: "Created By User ID", value: (r) => r.createdById },
      { label: "Employee Name", value: (r) => r.creatorName },
      { label: "Employee Code", value: (r) => r.employeeCode },
      { label: "Employee Email", value: (r) => r.creatorEmail },
      { label: "Assigned Team", value: (r) => r.teamName },
      { label: "Application", value: (r) => r.applicationName },
      { label: "Application Owner", value: (r) => r.applicationOwner },
      { label: "Server Details", value: (r) => r.serverDetails },
      { label: "Created At", value: (r) => r.createdAt?.toISOString() },
      { label: "Updated At", value: (r) => r.updatedAt?.toISOString() },
      { label: "Resolved At", value: (r) => r.resolvedAt?.toISOString() },
      { label: "Response SLA Breached", value: (r) => r.responseSlaBreached },
      { label: "Resolution SLA Breached", value: (r) => r.resolutionSlaBreached },
    ]);
  } catch (error) {
    return handleError(res, error, "Unable to export tickets");
  }
};

export const exportUserAnalytics = async (req, res) => {
  try {
    const rows = await reportService.exportUserAnalytics(req.query);

    return sendCsv(res, "user-ticket-analytics.csv", rows, [
      { label: "User ID", value: (r) => r.userId },
      { label: "Employee Code", value: (r) => r.employeeCode },
      { label: "Employee Name", value: (r) => r.employeeName },
      { label: "Email", value: (r) => r.email },
      { label: "Total Tickets", value: (r) => r.totalTickets },
      { label: "Most Frequent Category", value: (r) => r.mostFrequentCategory },
      { label: "Category Ticket Count", value: (r) => r.mostFrequentCategoryCount },
      { label: "Category Breakdown", value: (r) => r.categoryBreakdown },
    ]);
  } catch (error) {
    return handleError(res, error, "Unable to export user analytics");
  }
};

export const exportTicketActivities = async (req, res) => {
  try {
    const activities = await reportService.exportTicketActivities(req.query);

    return sendCsv(res, "ticket-activity-report.csv", activities, [
      { label: "Activity ID", value: (r) => r.id },
      { label: "Ticket ID", value: (r) => r.ticketId },
      { label: "Ticket Number", value: (r) => r.ticket?.ticketNumber },
      { label: "Ticket Title", value: (r) => r.ticket?.title },
      { label: "Ticket Creator ID", value: (r) => r.ticket?.createdById },
      { label: "Ticket Creator", value: (r) => r.ticket?.createdBy?.name },
      { label: "Actor User ID", value: (r) => r.userId },
      { label: "Actor Name", value: (r) => r.user?.name },
      { label: "Action", value: (r) => r.action },
      { label: "Details", value: (r) => r.details },
      { label: "Created At", value: (r) => r.createdAt?.toISOString() },
    ]);
  } catch (error) {
    return handleError(res, error, "Unable to export ticket activities");
  }
};

export const exportAuditLogs = async (req, res) => {
  try {
    const logs = await reportService.exportAuditLogs(req.query);

    return sendCsv(res, "system-audit-report.csv", logs, [
      { label: "Audit ID", value: (r) => r.id },
      { label: "Actor User ID", value: (r) => r.actorId },
      { label: "Actor Name", value: (r) => r.user?.name },
      { label: "Actor Email", value: (r) => r.user?.email },
      { label: "Action", value: (r) => r.action },
      { label: "Entity Type", value: (r) => r.entityType },
      { label: "Entity ID", value: (r) => r.entityId },
      { label: "Details", value: (r) => r.details },
      { label: "Created At", value: (r) => r.createdAt?.toISOString() },
    ]);
  } catch (error) {
    return handleError(res, error, "Unable to export system audit logs");
  }
};

export const getSuperAdminAnalytics = async (req, res) => {
  try {
    const result = await reportService.getSuperAdminAnalytics(req.query);
    return res.json(result);
  } catch (error) {
    return handleError(
      res,
      error,
      "Unable to load Super Admin analytics"
    );
  }
};


export const getExecutiveDashboard = async (req, res) => {
  try {
    const result = await reportService.getExecutiveDashboard(req.query);
    return res.json(result);
  } catch (error) {
    return handleError(
      res,
      error,
      "Unable to load executive dashboard"
    );
  }
};


export const getTicketAging = async (req, res) => {
  try {
    const result = await reportService.getTicketAging(req.query);
    return res.json(result);
  } catch (error) {
    return handleError(res, error, "Unable to load ticket aging report");
  }
};


export const getBacklogAnalysis = async (req, res) => {
  try {
    const result = await reportService.getBacklogAnalysis(req.query);
    return res.json(result);
  } catch (error) {
    return handleError(
      res,
      error,
      "Unable to load backlog analysis"
    );
  }
};


export const getReopenedTickets = async (req, res) => {
  try {
    const result = await reportService.getReopenedTickets(req.query);
    return res.json(result);
  } catch (error) {
    return handleError(
      res,
      error,
      "Unable to load reopened tickets report"
    );
  }
};


export const getTimeInStatus = async (req, res) => {
  try {
    const result = await reportService.getTimeInStatus(req.query);
    return res.json(result);
  } catch (error) {
    return handleError(
      res,
      error,
      "Unable to load time-in-status analytics"
    );
  }
};
