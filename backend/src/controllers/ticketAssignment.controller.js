import { audit } from "../services/audit.service.js";

import {
  recordTicketActivity,
} from "../services/ticket.utility.js";

import assignmentService from "../services/ticketAssignment.service.js";

export const assignTicket = async (req, res) => {

  try {

    const { teamId } = req.body;

    if (!teamId) {
      return res.status(400).json({
        message: "Team is required",
      });
    }

    const {
      ticket,
      team,
      escalationDueAt,
    } = await assignmentService.assign(
      req.params.id,
      teamId
    );

    await recordTicketActivity(
      ticket.id,
      req.user.id,
      "TEAM_ASSIGNED",
      {
        oldTeamId: ticket.assignedTeamId,
        newTeamId: team.id,
      }
    );

    await audit(
      req.user.id,
      "ASSIGN_TICKET",
      "TICKET",
      ticket.id,
      {
        oldTeamId: ticket.assignedTeamId,
        newTeamId: team.id,
        newTeamName: team.name,
      }
    );

    return res.json({
      message: `Ticket assigned to ${team.name}.`,
      escalationDueAt,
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
      "Selected team does not exist"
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