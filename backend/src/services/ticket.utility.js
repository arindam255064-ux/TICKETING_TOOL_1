import prisma from "../prisma/client.js";
const RESPONSE_TIME_MINUTES = 15;

export function createEscalationDeadline() {
  return new Date(
    Date.now() + RESPONSE_TIME_MINUTES * 60 * 1000
  ).toISOString();
}


export async function calculateSlaDeadlines(priority) {

  const policy = await prisma.slaPolicy.findUnique({
    where: {
      priority,
    },
  });

  if (!policy) {
    throw new Error(
      `No SLA policy configured for ${priority}`
    );
  }

  const now = Date.now();

  return {
    responseDueAt: new Date(
      now + policy.responseMinutes * 60000
    ),

    resolutionDueAt: new Date(
      now + policy.resolutionMinutes * 60000
    ),
  };

}

export async function createNotification({
  userId = null,
  ticketId = null,
  type,
  title,
  message,
}) {
  return prisma.notification.create({
    data: {
      userId,
      ticketId,
      type,
      title,
      message,
    },
  });
}


export async function createNotificationForRoles(
  roles,
  title,
  message,
  ticketId = null,
  type = "INFO"
) {

  const users = await prisma.user.findMany({
    where: {
      role: {
        name: {
          in: roles,
        },
      },
    },
    select: {
      id: true,
    },
  });

  for (const user of users) {

    await prisma.notification.create({
      data: {
        userId: user.id,
        ticketId,
        type,
        title,
        message,
      },
    });

  }

}

export async function recordTicketActivity(
  ticketId,
  actorId,
  action,
  details = {}
) {

  return prisma.ticketActivity.create({
    data: {
      ticketId,
      userId: actorId,
      action,
      details: JSON.stringify(details),
    },
  });

}


export function canAccessTicket(user, ticket) {

  if (
    user.role === "ADMIN" ||
    user.role === "SUPER_ADMIN"
  ) {
    return true;
  }

  if (
    user.role === "USER" &&
    ticket.createdById === user.id
  ) {
    return true;
  }

  if (
    user.role === "TEAM" &&
    ticket.assignedTeamId === user.teamId
  ) {
    return true;
  }

  return false;

}