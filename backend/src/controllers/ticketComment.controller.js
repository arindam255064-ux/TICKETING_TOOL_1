
import { audit } from "../services/audit.service.js";

import {
  canAccessTicket,
  recordTicketActivity,
} from "../services/ticket.utility.js";

import commentService from "../services/comment.service.js";
import userRepository from "../repositories/user.repository.js";

export const addComment = async (req, res) => {
  try {
    const { comment, internal } = req.body;

    if (!comment?.trim()) {
      return res.status(400).json({
        message: "Comment is required",
      });
    }

    // Check ticket access before saving the comment.
    const ticketResult = await commentService.getTicket(req.params.id);

    if (!ticketResult) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    if (!(await canAccessTicket(req.user, ticketResult))) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    // Internal comments require an explicit permission.
    if (internal === true) {
      const currentUser = await userRepository.getUserPermissions(
        req.user.id
      );

      const hasInternalCommentPermission =
        currentUser?.status === "ACTIVE" &&
        (currentUser.permissionSets || []).some((assignment) => {
          const permissionSet = assignment.permissionSet;

          if (!permissionSet?.active) return false;

          return (permissionSet.permissions || []).some((item) => {
            const permission = item.permission;

            return (
              permission?.name === "ticket.internal_comment" &&
              permission.active &&
              (!permission.module || permission.module.active)
            );
          });
        });

      if (!hasInternalCommentPermission) {
        return res.status(403).json({
          message: "You do not have permission to add internal comments",
        });
      }
    }

    const result = await commentService.addComment(
      req.params.id,
      req.user,
      comment.trim(),
      internal === true
    );

    await recordTicketActivity(
      result.ticket.id,
      req.user.id,
      "COMMENT_ADDED",
      {
        comment: comment.trim(),
        internal: internal === true,
      }
    );

    await audit(
      req.user.id,
      "ADD_COMMENT",
      "TICKET",
      result.ticket.id,
      {
        commentId: result.comment.id,
        internal: internal === true,
      }
    );

    return res.status(201).json({
      message: "Comment added",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: error.message,
    });
  }
};
