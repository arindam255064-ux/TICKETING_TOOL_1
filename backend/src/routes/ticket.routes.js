import express from "express";

import { authenticate, authorize } from "../auth.js";

import { createTicket } from "../controllers/ticket.controller.js";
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
  authorize(
    "USER",
    "ADMIN",
    "SUPER_ADMIN"
  ),
  createTicket
);

export default router;


router.get(
  "/",
  authenticate,
  authorize(
    "USER",
    "TEAM",
    "ADMIN",
    "SUPER_ADMIN"
  ),
  getTickets
);

router.get(
  "/search",
  authenticate,
  authorize(
    "USER",
    "TEAM",
    "ADMIN",
    "SUPER_ADMIN"
  ),
  searchTickets
);

router.get(
  "/:id",
  authenticate,
  authorize(
    "USER",
    "TEAM",
    "ADMIN",
    "SUPER_ADMIN"
  ),
  getTicketById
);


router.get(
  "/:id/activity",
  authenticate,
  getTicketActivity
);


router.get(
  "/:id/attachments",
  authenticate,
  getTicketAttachments
);

router.post(
  "/:id/attachments",
  authenticate,
  upload.array("file", 5),
  uploadTicketAttachments
);

router.get(
  "/attachments/:id/download",
  authenticate,
  downloadAttachment
);


router.post(
    "/:id/comments",
    authenticate,
    addComment
);

router.patch(
  "/:id/assign",
  authenticate,
  authorize(
    "ADMIN",
    "SUPER_ADMIN"
  ),
  assignTicket
);


router.patch(
    "/:id/status",
    authenticate,
    authorize(
        "TEAM",
        "ADMIN",
        "SUPER_ADMIN"
    ),
    updateTicketStatus
);