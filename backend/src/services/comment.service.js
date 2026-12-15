
import commentRepository from "../repositories/comment.repository.js";
import userRepository from "../repositories/user.repository.js";

class CommentService {
  async getTicket(ticketId) {
    return commentRepository.findTicket(ticketId);
  }

  async addComment(ticketId, user, comment, internal) {
    const ticket = await commentRepository.findTicket(ticketId);

    if (!ticket) {
      throw new Error("Ticket not found");
    }

    const savedComment = await commentRepository.create({
      ticketId,
      userId: user.id,
      message: comment,
      internal,
    });

    // Record first response when the commenter belongs
    // to the team assigned to this ticket.
    const currentUser = await userRepository.getUserPermissions(user.id);

    if (
      currentUser?.teamId &&
      currentUser.teamId === ticket.assignedTeamId &&
      !ticket.firstResponseAt
    ) {
      await commentRepository.markFirstResponse(ticketId);
    }

    return {
      ticket,
      comment: savedComment,
    };
  }
}

export default new CommentService();
