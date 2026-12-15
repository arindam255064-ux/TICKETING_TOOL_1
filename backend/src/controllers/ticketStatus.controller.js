
import ticketStatusService from "../services/ticketStatus.service.js";

import { audit } from "../services/audit.service.js";

import {
  createNotification,
  createNotificationForPermissions,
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

    const { status, reason = "" } = req.body;

    const remarks =
      typeof reason === "string" ? reason.trim() : "";

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid status",
      });
    }

    if (remarks.length > 1000) {
      return res.status(400).json({
        message: "Remarks cannot exceed 1000 characters",
      });
    }

    // Mandatory reason for ON_HOLD and CANCELLED
    if (
      ["ON_HOLD", "CANCELLED"].includes(status) &&
      !remarks
    ) {
      return res.status(400).json({
        message: "A reason is required for this status change",
      });
    }

    const { previous, current } =
      await ticketStatusService.updateStatus(
        req.params.id,
        status,
        req.user
      );

    // Record activity with complete status history
    await recordTicketActivity(
      current.id,
      req.user.id,
      "STATUS_CHANGED",
      {
        from: previous.status,
        to: current.status,
        reason: remarks || null,
        role: req.user.role || null,
        slaPausedAt: current.slaPausedAt || null,
      }
    );

    const notificationMessage =
      `${current.ticketNumber} changed from ` +
      `${previous.status} to ${current.status}`;

    await createNotification({
      userId: previous.createdById,
      ticketId: current.id,
      type: "INFO",
      title: "Ticket status updated",
      message: notificationMessage,
    });

    createNotificationForPermissions(
  ["notification.view", "ticket.view_all"],
      "Ticket status updated",
      notificationMessage,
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
        reason: remarks || null,
      }
    );

    return res.json({
      message: "Ticket status updated",
    });

  } catch (error) {
    console.error(error);

    if (error.message === "Ticket not found") {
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
