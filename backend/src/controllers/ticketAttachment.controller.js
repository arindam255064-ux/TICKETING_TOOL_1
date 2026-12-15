
import fs from "fs";
import path from "path";

import { audit } from "../services/audit.service.js";

import {
  recordTicketActivity,
  canAccessTicket,
} from "../services/ticket.utility.js";

import attachmentService from "../services/ticketAttachment.service.js";

export const getTicketAttachments = async (req, res) => {
  try {
    const ticket = await attachmentService.getTicket(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    if (!(await canAccessTicket(req.user, ticket))) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    const attachments = await attachmentService.getAttachments(
      req.params.id
    );

    return res.json(attachments);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

export const uploadTicketAttachments = async (req, res) => {
  try {
    const ticket = await attachmentService.getTicket(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    if (!(await canAccessTicket(req.user, ticket))) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    if (!req.files?.length) {
      return res.status(400).json({
        message: "Please select at least one file",
      });
    }

    const uploaded = await attachmentService.upload(
      req.params.id,
      req.files,
      req.user.id
    );

    for (const attachment of uploaded) {
      await recordTicketActivity(
        req.params.id,
        req.user.id,
        "ATTACHMENT_ADDED",
        {
          attachmentId: attachment.id,
          fileName: attachment.originalName,
        }
      );
    }

    await audit(
      req.user.id,
      "ADD_ATTACHMENTS",
      "TICKET",
      req.params.id,
      {
        files: uploaded.map((f) => ({
          id: f.id,
          file: f.originalName,
        })),
      }
    );

    return res.status(201).json({
      message: "Attachments uploaded successfully",
      attachments: uploaded,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

export const downloadAttachment = async (req, res) => {
  try {
    const attachment = await attachmentService.getAttachment(
      req.params.id
    );

    if (!(await canAccessTicket(req.user, attachment.ticket))) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    const filePath = path.resolve(
      "uploads",
      attachment.fileName
    );

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        message: "File not found",
      });
    }

    return res.download(
      filePath,
      attachment.originalName
    );
  } catch (error) {
    console.error(error);

    return res.status(404).json({
      message: error.message,
    });
  }
};
