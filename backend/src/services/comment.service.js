import commentRepository from "../repositories/comment.repository.js";

class CommentService {

  async addComment(ticketId, user, comment, internal) {

    const ticket =
      await commentRepository.findTicket(ticketId);

    if (!ticket) {
      throw new Error("Ticket not found");
    }

    const savedComment =
      await commentRepository.create({

        ticketId,

        userId: user.id,

        message: comment,

        internal,

      });

    if (
      user.role === "TEAM" &&
      !ticket.firstResponseAt
    ) {

      await commentRepository.markFirstResponse(
        ticketId
      );

    }

    return {
      ticket,
      comment: savedComment,
    };

  }

}

export default new CommentService();