
import {
  createGrievance as createGrievanceService,
  getGrievances as getGrievancesService,
  getGrievance as getGrievanceService,
  addGrievanceMessage as addGrievanceMessageService,
  updateGrievanceStatus as updateGrievanceStatusService,
  assignGrievance as assignGrievanceService,
} from "../services/grievance.service.js";

function handleError(res, error) {
  console.error("Grievance API error:", error);

  const message = error.message || "Internal server error";

  const status =
    message.includes("not found") ? 404 :
    message.includes("access denied") || message.includes("Access denied") ? 403 :
    message.includes("required") ||
    message.includes("Invalid") ||
    message.includes("Cannot reply") ||
    message.includes("Assignee") ? 400 :
    500;

  return res.status(status).json({ message });
}

export async function createGrievance(req, res) {
  try {
    console.log("REQUEST BODY:", req.body);
    console.log("USER ID:", req.user?.id);

    const grievance = await createGrievanceService(
      req.body,
      req.user.id
    );

    return res.status(201).json({
      message: "Grievance submitted successfully",
      grievance,
    });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getGrievances(req, res) {
  try {
    const grievances = await getGrievancesService(req.user.id);
    return res.json({ grievances });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getGrievance(req, res) {
  try {
    const grievance = await getGrievanceService(
      req.params.id,
      req.user.id
    );

    return res.json({ grievance });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function addGrievanceMessage(req, res) {
  try {
    const message = await addGrievanceMessageService(
      req.params.id,
      req.user.id,
      req.body.message
    );

    return res.status(201).json({
      message: "Reply added successfully",
      data: message,
    });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function updateGrievanceStatus(req, res) {
  try {
    const grievance = await updateGrievanceStatusService(
      req.params.id,
      req.user.id,
      req.body.status
    );

    return res.json({
      message: "Grievance status updated successfully",
      grievance,
    });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function assignGrievance(req, res) {
  try {
    const grievance = await assignGrievanceService(
      req.params.id,
      req.user.id,
      req.body.assignedToId
    );

    return res.json({
      message: "Grievance assigned successfully",
      grievance,
    });
  } catch (error) {
    return handleError(res, error);
  }
}
