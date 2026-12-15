import escalationRepository from "../repositories/escalation.repository.js";

import { audit } from "../services/audit.service.js";

import {
  createNotificationForPermissions,
} from "../services/ticket.utility.js";

const RESPONSE_TIME_MINUTES = 15;
const ESCALATION_CHECK_INTERVAL_MS = 60 * 1000;

async function checkTicketEscalations() {

  try {

    const overdueTickets =
      await escalationRepository.getOverdueTickets();

    for (const ticket of overdueTickets) {

      const message =
        "No reaction from the concerned team regarding this issue. Escalation forwarded to the authority.";

      await escalationRepository.escalate(
        ticket.id,
        message
      );

      await audit(
        null,
        "AUTO_ESCALATION",
        "TICKET",
        ticket.id,
        {
          ticketNumber: ticket.ticketNumber,
          assignedTeamId: ticket.assignedTeamId,
          assignedTeamName: ticket.assignedTeam?.name,
          escalationLevel: 1,
          reason: `No concerned-team response within ${RESPONSE_TIME_MINUTES} minutes`,
        }
      );

      createNotificationForPermissions(
  ["notification.view", "ticket.view_all"],
        "Ticket Escalated",
        `${ticket.ticketNumber} has been automatically escalated.`,
        ticket.id,
        "WARNING"
      );

      console.log(
        `Ticket ${ticket.ticketNumber} escalated`
      );

    }

  } catch (error) {

    console.error(
      "Escalation checker error:",
      error
    );

  }

}

export async function startEscalationJob() {

  await checkTicketEscalations();

  const interval = setInterval(
    checkTicketEscalations,
    ESCALATION_CHECK_INTERVAL_MS
  );

  interval.unref();

  console.log(
    "Ticket escalation checker runs every 60 seconds"
  );

}