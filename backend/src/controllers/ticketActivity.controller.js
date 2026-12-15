import ticketActivityService from "../services/ticketActivity.service.js";
import { canAccessTicket } from "../services/ticket.utility.js";

export const getTicketActivity = async (req, res) => {

  try {

    const {
      ticket,
      activities,
    } = await ticketActivityService.getTicketActivity(
      req.params.id
    );

    if (!await canAccessTicket(req.user, ticket)) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    const response = activities.map(activity => ({

      id: activity.id,

      action: activity.action,

      details: activity.details,

      createdAt: activity.createdAt,

      actor: activity.user
        ? {
            id: activity.user.id,
            name: activity.user.name,
            role: activity.user.role?.name,
          }
        : null,

    }));

    return res.json(response);

  } catch (error) {

    console.error(error);

    if (error.message === "Ticket not found") {
      return res.status(404).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: error.message,
    });

  }

};