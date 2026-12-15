import repository from "../repositories/ticketAttachment.repository.js";

class TicketAttachmentService {

  async getAttachments(ticketId) {

    const ticket = await repository.findTicket(ticketId);

    if (!ticket) {
      throw new Error("Ticket not found");
    }

    return repository.getAttachments(ticketId);

  }

  async getTicket(ticketId) {
  return repository.findTicket(ticketId);
}


  async upload(ticketId, files, userId) {

    const ticket = await repository.findTicket(ticketId);

    if (!ticket) {
      throw new Error("Ticket not found");
    }

    const uploaded = [];

    for (const file of files) {

      const attachment =
        await repository.create({

          ticketId,

          uploadedById: userId,

          fileName: file.filename,

          originalName: file.originalname,

          mimeType: file.mimetype,

          fileSize: file.size,

        });

      uploaded.push(attachment);

    }

    return uploaded;

  }

  async getAttachment(id) {

    const attachment =
      await repository.findAttachment(id);

    if (!attachment) {
      throw new Error("Attachment not found");
    }

    return attachment;

  }

}

export default new TicketAttachmentService();