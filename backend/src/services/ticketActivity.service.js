import repository from "../repositories/ticketActivity.repository.js";

class TicketActivityService {

  async getTicketActivity(ticketId) {

    const ticket =
      await repository.findTicket(ticketId);

    if (!ticket) {
      throw new Error("Ticket not found");
    }

    return {
      ticket,
      activities: await repository.getActivities(ticketId),
    };

  }

}

export default new TicketActivityService();