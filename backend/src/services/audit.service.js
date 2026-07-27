import prisma from "../prisma/client.js";

export async function audit(
  actorId,
  action,
  entityType,
  entityId,
  details = {}
) {
  return prisma.auditLog.create({
    data: {
      actorId,
      action,
      entityType,
      entityId,
      details: JSON.stringify(details),
    },
  });
}