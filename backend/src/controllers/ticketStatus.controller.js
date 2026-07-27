import ticketStatusService from "../services/ticketStatus.service.js";

import { audit } from "../services/audit.service.js";

import {
  createNotification,
  createNotificationForRoles,
  recordTicketActivity,
} from "../services/ticket.utility.js";

export const updateTicketStatus = async (req, res) => {
  try {

    const allowedStatuses = [
      "OPEN",
      "ASSIGNED",
      "IN_PROGRESS",
      "ON_HOLD",
      "RESOLVED",
      "CLOSED",
      "CANCELLED",
    ];

    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid status",
      });
    }

    const { previous, current } =
      await ticketStatusService.updateStatus(
        req.params.id,
        status,
        req.user
      );

    await recordTicketActivity(
      current.id,
      req.user.id,
      "STATUS_CHANGED",
      {
        from: previous.status,
        to: current.status,
      }
    );

    await createNotification({
      userId: previous.createdById,
      ticketId: current.id,
      type: "INFO",
      title: "Ticket status updated",
      message: `${current.ticketNumber} changed from ${previous.status} to ${current.status}`,
    });

    await createNotificationForRoles(
      ["ADMIN", "SUPER_ADMIN"],
      "Ticket status updated",
      `${current.ticketNumber} changed from ${previous.status} to ${current.status}`,
      current.id,
      "INFO"
    );

    await audit(
      req.user.id,
      "CHANGE_STATUS",
      "TICKET",
      current.id,
      {
        from: previous.status,
        to: current.status,
      }
    );

    return res.json({
      message: "Ticket status updated",
    });

  } catch (error) {

    console.error(error);

    if (
      error.message === "Ticket not found"
    ) {
      return res.status(404).json({
        message: error.message,
      });
    }

    if (
      error.message ===
      "This ticket is not assigned to your team"
    ) {
      return res.status(403).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: error.message,
    });

  }
};