import repository from "../repositories/sla.repository.js";

import { audit } from "../services/audit.service.js";

import {
  createNotification,
  createNotificationForRoles,
  recordTicketActivity,
} from "../services/ticket.utility.js";

const SLA_CHECK_INTERVAL_MS = 60 * 1000;

async function checkSlaBreaches() {

  try {

    const responseBreaches =
      await repository.getResponseBreaches();

    for (const ticket of responseBreaches) {

      await repository.markResponseBreached(ticket.id);

      await recordTicketActivity(
        ticket.id,
        null,
        "RESPONSE_SLA_BREACHED",
        {
          responseDueAt: ticket.responseDueAt,
        }
      );

      if (ticket.assignedTeamId) {
        await createNotification({
          teamId: ticket.assignedTeamId,
          ticketId: ticket.id,
          type: "WARNING",
          title: "Response SLA breached",
          message: `Response SLA has been breached for ${ticket.ticketNumber}.`,
        });
      }

      await createNotificationForRoles(
        ["ADMIN", "SUPER_ADMIN"],
        "Response SLA breached",
        `${ticket.ticketNumber} has breached response SLA.`,
        ticket.id,
        "WARNING"
      );

      await audit(
        null,
        "RESPONSE_SLA_BREACHED",
        "TICKET",
        ticket.id,
        {
          ticketNumber: ticket.ticketNumber,
          responseDueAt: ticket.responseDueAt,
        }
      );
    }

    const resolutionBreaches =
      await repository.getResolutionBreaches();

    for (const ticket of resolutionBreaches) {

      await repository.markResolutionBreached(ticket.id);

      await recordTicketActivity(
        ticket.id,
        null,
        "RESOLUTION_SLA_BREACHED",
        {
          resolutionDueAt: ticket.resolutionDueAt,
        }
      );

      if (ticket.assignedTeamId) {
        await createNotification({
          teamId: ticket.assignedTeamId,
          ticketId: ticket.id,
          type: "WARNING",
          title: "Resolution SLA breached",
          message: `Resolution SLA has been breached for ${ticket.ticketNumber}.`,
        });
      }

      await createNotification({
        userId: ticket.createdById,
        ticketId: ticket.id,
        type: "WARNING",
        title: "Ticket resolution delayed",
        message: `${ticket.ticketNumber} has exceeded its resolution SLA.`,
      });

      await createNotificationForRoles(
        ["ADMIN", "SUPER_ADMIN"],
        "Resolution SLA breached",
        `${ticket.ticketNumber} has breached resolution SLA.`,
        ticket.id,
        "WARNING"
      );

      await audit(
        null,
        "RESOLUTION_SLA_BREACHED",
        "TICKET",
        ticket.id,
        {
          ticketNumber: ticket.ticketNumber,
          resolutionDueAt: ticket.resolutionDueAt,
        }
      );
    }

  } catch (error) {

    console.error(
      "SLA checker error:",
      error
    );

  }

}

export async function startSlaJob() {

  await checkSlaBreaches();

  const interval = setInterval(
    checkSlaBreaches,
    SLA_CHECK_INTERVAL_MS
  );

  interval.unref();

  console.log(
    "SLA checker runs every 60 seconds"
  );

}