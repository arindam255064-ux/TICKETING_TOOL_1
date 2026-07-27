import ticketQueryService from "../services/ticketQuery.service.js";

export const getTickets = async (req, res) => {
  try {

    const tickets =
      await ticketQueryService.getTickets(req.user);

    return res.json(tickets);

  } catch (error) {

    console.error("Ticket list error:", error);

    return res.status(500).json({
      message: "Unable to load tickets",
    });

  }
};

export const searchTickets = async (req, res) => {
  try {

    const tickets =
      await ticketQueryService.getTickets(req.user);

    let results = tickets;

    if (req.query.q?.trim()) {

      const search =
        req.query.q.trim().toLowerCase();

      results = results.filter(ticket =>
        ticket.ticketNumber.toLowerCase().includes(search) ||
        ticket.title.toLowerCase().includes(search) ||
        ticket.description.toLowerCase().includes(search)
      );

    }

    if (req.query.status) {
      results = results.filter(
        ticket => ticket.status === req.query.status
      );
    }

    if (req.query.priority) {
      results = results.filter(
        ticket => ticket.priority === req.query.priority
      );
    }

    if (req.query.teamId) {
      results = results.filter(
        ticket => ticket.assignedTeamId === req.query.teamId
      );
    }

    if (req.query.category) {
      results = results.filter(
        ticket => ticket.category === req.query.category
      );
    }

    if (req.query.dateFrom) {

      const from = new Date(req.query.dateFrom);

      results = results.filter(
        ticket => new Date(ticket.createdAt) >= from
      );

    }

    if (req.query.dateTo) {

      const to = new Date(req.query.dateTo);

      results = results.filter(
        ticket => new Date(ticket.createdAt) <= to
      );

    }

    return res.json(results);

  } catch (error) {

    console.error("Ticket search error:", error);

    return res.status(500).json({
      message: "Unable to search tickets",
    });

  }
};

export const getTicketById = async (req, res) => {
  try {

    const ticket =
      await ticketQueryService.getTicket(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    if (
      req.user.role === "USER" &&
      ticket.createdById !== req.user.id
    ) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    if (
      req.user.role === "TEAM" &&
      ticket.assignedTeamId !== req.user.teamId
    ) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    return res.json(ticket);

  } catch (error) {

    console.error("Ticket details error:", error);

    return res.status(500).json({
      message: "Unable to load ticket",
    });

  }
};