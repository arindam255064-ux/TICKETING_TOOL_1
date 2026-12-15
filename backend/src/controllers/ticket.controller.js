

import ticketService from "../services/ticket.service.js";

import {
  createNotification,
  createNotificationForPermissions,
  recordTicketActivity,
} from "../services/ticket.utility.js";

import { audit } from "../services/audit.service.js";

export const createTicket = async (req, res) => {
  try {

    const {
  title,
  description,
  category,
  priority,
  teamId,
  serverDetails,
  applicationName,
  applicationOwner,
} = req.body;

    if (
      !title?.trim() ||
      !description?.trim() ||
      !category ||
      !priority ||
      !teamId
    ) {
      return res.status(400).json({
        message:
          "All fields, including concerned team, are required",
      });
    }

    const { ticket, ticketNumber } =
  await ticketService.createTicket(
    {
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      teamId,
      serverDetails: serverDetails?.trim() || null,
      applicationName: applicationName?.trim() || null,
      applicationOwner: applicationOwner?.trim() || null,
    },
    req.user.id
  );

    await createNotification({
      userId: req.user.id,
      ticketId: ticket.id,
      type: "SUCCESS",
      title: "Ticket Created",
      message: `${ticketNumber} created successfully.`,
    });

    createNotificationForPermissions(
  ["notification.view", "ticket.view_all"],
      "New Ticket",
      `${ticketNumber} has been created.`,
      ticket.id,
      "INFO"
    );

    await recordTicketActivity(
      ticket.id,
      req.user.id,
      "TICKET_CREATED",
      {
        ticketNumber,
        priority,
      }
    );

    await audit(
      req.user.id,
      "CREATE_TICKET",
      "TICKET",
      ticket.id,
      {
        ticketNumber,
      }
    );

    return res.status(201).json({
      id: ticket.id,
      ticketNumber,
      message: "Ticket created successfully",
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: error.message,
    });

  }
};