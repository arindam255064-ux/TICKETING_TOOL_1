import { audit } from "../services/audit.service.js";

import {
  canAccessTicket,
  recordTicketActivity,
} from "../services/ticket.utility.js";

import commentService from "../services/comment.service.js";

export const addComment = async (req, res) => {

  try {

    const { comment, internal } = req.body;

    if (!comment?.trim()) {

      return res.status(400).json({
        message: "Comment is required",
      });

    }

    const result =
      await commentService.addComment(

        req.params.id,

        req.user,

        comment.trim(),

        req.user.role === "USER"
          ? false
          : Boolean(internal)

      );

    if (
      !canAccessTicket(
        req.user,
        result.ticket
      )
    ) {

      return res.status(403).json({
        message: "Access denied",
      });

    }

    await recordTicketActivity(

      result.ticket.id,

      req.user.id,

      "COMMENT_ADDED",

      {
        comment,
      }

    );

    await audit(

      req.user.id,

      "ADD_COMMENT",

      "TICKET",

      result.ticket.id,

      {
        commentId: result.comment.id,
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