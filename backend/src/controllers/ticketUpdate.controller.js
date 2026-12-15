import ticketUpdateService from "../services/ticketUpdate.service.js";

import { audit } from "../services/audit.service.js";

import {
  recordTicketActivity,
} from "../services/ticket.utility.js";

export const updateTicket = async (req, res) => {

  try {

    const updated =
      await ticketUpdateService.update(
        req.params.id,
        req.body
      );

    await recordTicketActivity(
      updated.id,
      req.user.id,
      "TICKET_UPDATED",
      {}
    );

    await audit(
      req.user.id,
      "UPDATE_TICKET",
      "TICKET",
      updated.id,
      {}
    );

    return res.json({

      message: "Ticket updated successfully",

      ticket: updated,

    });

  } catch (error) {

    console.error(error);

    if (
      error.message === "Ticket not found" ||
      error.message === "Selected team does not exist"
    ) {

      return res.status(400).json({
        message: error.message,
      });

    }

    return res.status(500).json({
      message: error.message,
    });

  }

};