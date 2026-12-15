import express from "express";

import { authenticate } from "../auth.js";

import { createTicket } from "../controllers/ticket.controller.js";
import { hasPermission } from "../middleware/permission.middleware.js";
import {
  getTickets,
  searchTickets,
  getTicketById,
} from "../controllers/ticketQuery.controller.js";
import { getTicketActivity } from "../controllers/ticketActivity.controller.js";
import {
  getTicketAttachments,
  uploadTicketAttachments,
  downloadAttachment,
} from "../controllers/ticketAttachment.controller.js";
import upload from "../upload.js";
import {
  updateTicket,
} from "../controllers/ticketUpdate.controller.js";
import {
    addComment,
} from "../controllers/ticketComment.controller.js";

import {
  assignTicket,
} from "../controllers/ticketAssignment.controller.js";

import {
    updateTicketStatus
} from "../controllers/ticketStatus.controller.js";

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Create Ticket
|--------------------------------------------------------------------------
*/

router.post(
  "/",
  authenticate,
  hasPermission("ticket.create"),
  createTicket
);




router.get(
  "/",
  authenticate,
  hasPermission("ticket.view"),
  getTickets
);

router.get(
  "/search",
  authenticate,
  hasPermission("ticket.view"),
  searchTickets
);

router.get(
  "/:id",
  authenticate,
  hasPermission("ticket.view"),
  getTicketById
);


router.get(
  "/:id/activity",
  authenticate,
  hasPermission("ticket.view"),
  getTicketActivity
);


router.get(
  "/:id/attachments",
  authenticate,
  hasPermission("ticket.view"),
  getTicketAttachments
);
router.post("/:id/attachments", authenticate, hasPermission("ticket.attachment"), upload.array("file", 5), uploadTicketAttachments);
router.get(
  "/attachments/:id/download",
  authenticate,
  hasPermission("ticket.view"),
  downloadAttachment
);


router.post("/:id/comments", authenticate, hasPermission("ticket.comment"), addComment);

router.patch(
  "/:id/assign",
  authenticate,
  hasPermission("ticket.update"),
  assignTicket
);


router.patch(
    "/:id/status",
    authenticate,
    hasPermission("ticket.update"),
    updateTicketStatus
);

router.patch(
  "/:id",
  authenticate,
  hasPermission("ticket.update"),
  updateTicket
);


export default router;