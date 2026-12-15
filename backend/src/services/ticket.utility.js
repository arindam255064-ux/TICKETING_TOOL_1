import prisma from "../prisma/client.js";
import userRepository from "../repositories/user.repository.js";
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
  teamId = null,
  ticketId = null,
  type,
  title,
  message,
}) {
  // Direct notification to one user
  if (userId) {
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

  // Notification to all active members of a team
  if (teamId) {
    const users = await prisma.user.findMany({
      where: {
        teamId,
        status: "ACTIVE",
      },
      select: {
        id: true,
      },
    });

    if (users.length === 0) return [];

    return prisma.notification.createMany({
      data: users.map((user) => ({
        userId: user.id,
        ticketId,
        type,
        title,
        message,
      })),
    });
  }

  return null;
}


export async function createNotificationForPermissions(
  requiredPermissions,
  title,
  message,
  ticketId = null,
  type = "INFO"
) {
  const users = await prisma.user.findMany({
    where: {
      status: "ACTIVE",
    },
    include: {
      permissionSets: {
        where: {
          permissionSet: {
            active: true,
          },
        },
        include: {
          permissionSet: {
            include: {
              permissions: {
                include: {
                  permission: {
                    include: {
                      module: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  const recipients = users.filter((user) => {
    const effectivePermissions = new Set();

    for (const assignment of user.permissionSets) {
      for (const item of assignment.permissionSet.permissions) {
        const permission = item.permission;

        if (
          permission.active &&
          (!permission.module || permission.module.active)
        ) {
          effectivePermissions.add(permission.name);
        }
      }
    }

    return requiredPermissions.every((permission) =>
      effectivePermissions.has(permission)
    );
  });

  if (recipients.length === 0) return;

  await prisma.notification.createMany({
    data: recipients.map((user) => ({
      userId: user.id,
      ticketId,
      type,
      title,
      message,
    })),
  });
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



export async function canAccessTicket(user, ticket) {
  if (!user?.id || !ticket) {
    return false;
  }

  const currentUser = await userRepository.getUserPermissions(user.id);

  if (!currentUser || currentUser.status !== "ACTIVE") {
    return false;
  }

  const permissions = new Set();

  for (const assignment of currentUser.permissionSets || []) {
    const permissionSet = assignment.permissionSet;

    if (!permissionSet || !permissionSet.active) {
      continue;
    }

    for (const item of permissionSet.permissions || []) {
      const permission = item.permission;

      if (
        permission &&
        permission.active &&
        (!permission.module || permission.module.active)
      ) {
        permissions.add(permission.name);
      }
    }
  }

  // Permission to view all tickets
  if (permissions.has("ticket.view_all")) {
    return true;
  }

  // Otherwise, allow access to tickets created by this user
  if (ticket.createdById === currentUser.id) {
    return true;
  }

  // Or tickets assigned to this user's team
  if (
    currentUser.teamId &&
    ticket.assignedTeamId === currentUser.teamId
  ) {
    return true;
  }

  return false;
}
