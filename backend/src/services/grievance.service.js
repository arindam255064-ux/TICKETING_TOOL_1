
import { randomBytes } from "node:crypto";
import prisma from "../prisma/client.js";
import userRepository from "../repositories/user.repository.js";

async function getEffectivePermissions(userId) {
  const user = await userRepository.getUserPermissions(userId);

  if (!user || user.status !== "ACTIVE") {
    throw new Error("User not found or inactive");
  }

  const permissions = new Set();

  for (const assignment of user.permissionSets || []) {
    const permissionSet = assignment.permissionSet;

    if (!permissionSet || !permissionSet.active) continue;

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

  return { user, permissions };
}

function hasAnyPermission(permissions, requiredPermissions) {
  return requiredPermissions.some((permission) =>
    permissions.has(permission)
  );
}

async function findAccessibleGrievance(id, userId) {
  const { permissions } = await getEffectivePermissions(userId);

  const canViewAll = hasAnyPermission(permissions, [
    "grievance.view",
    "grievance.manage",
  ]);

  const grievance = await prisma.grievance.findFirst({
    where: {
      id,
      ...(canViewAll ? {} : { createdById: userId }),
    },
    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
          employeeCode: true,
        },
      },
      assignedTo: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      messages: {
        orderBy: { createdAt: "asc" },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              role: { select: { name: true } },
            },
          },
        },
      },
    },
  });

  if (!grievance) {
    throw new Error("Grievance not found or access denied");
  }

  return grievance;
}

export async function createGrievance(data, userId) {
  const { permissions } = await getEffectivePermissions(userId);

  if (!permissions.has("grievance.create")) {
    throw new Error("Access denied");
  }

  const {
    subject,
    description,
    category,
    isConfidential = false,
  } = data;

  const allowedCategories = [
    "ACCESS_PERMISSION",
    "ROLE_TEAM",
    "PROFILE_CORRECTION",
    "PORTAL_TECHNICAL",
    "WORKPLACE_CONCERN",
    "OTHER",
  ];

  if (!subject?.trim() || !description?.trim()) {
    throw new Error("Subject and description are required");
  }

  if (!allowedCategories.includes(category)) {
    throw new Error("Invalid grievance category");
  }

  if (typeof isConfidential !== "boolean") {
    throw new Error("isConfidential must be true or false");
  }

  const date = new Date();
  const datePart = date.toISOString().slice(0, 10).replaceAll("-", "");
  const randomPart = randomBytes(3).toString("hex").toUpperCase();

  return prisma.grievance.create({
    data: {
      referenceNumber: `GRV-${datePart}-${randomPart}`,
      subject: subject.trim(),
      description: description.trim(),
      category,
      isConfidential,
      createdById: userId,
    },
  });
}

export async function getGrievances(userId) {
  const { permissions } = await getEffectivePermissions(userId);

  const canViewAll = hasAnyPermission(permissions, [
    "grievance.view",
    "grievance.manage",
  ]);

  return prisma.grievance.findMany({
    where: canViewAll ? {} : { createdById: userId },
    include: {
      createdBy: {
        select: { id: true, name: true, employeeCode: true },
      },
      assignedTo: {
        select: { id: true, name: true },
      },
      _count: { select: { messages: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getGrievance(id, userId) {
  return findAccessibleGrievance(id, userId);
}

export async function addGrievanceMessage(id, userId, message) {
  if (!message?.trim()) {
    throw new Error("Message is required");
  }

  const grievance = await findAccessibleGrievance(id, userId);
  const { permissions } = await getEffectivePermissions(userId);

  const isOwner = grievance.createdById === userId;
  const canReply = isOwner || permissions.has("grievance.reply");

  if (!canReply) {
    throw new Error("Access denied");
  }

  if (["CLOSED", "REJECTED"].includes(grievance.status)) {
    throw new Error("Cannot reply to a closed or rejected grievance");
  }

  return prisma.grievanceMessage.create({
    data: {
      grievanceId: id,
      userId,
      message: message.trim(),
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          role: { select: { name: true } },
        },
      },
    },
  });
}

export async function updateGrievanceStatus(id, userId, status) {
  const allowedStatuses = [
    "SUBMITTED",
    "UNDER_REVIEW",
    "IN_PROGRESS",
    "RESOLVED",
    "REJECTED",
    "CLOSED",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid grievance status");
  }

  const { permissions } = await getEffectivePermissions(userId);

  if (
    !hasAnyPermission(permissions, [
      "grievance.update",
      "grievance.manage",
    ])
  ) {
    throw new Error("Access denied");
  }

  await findAccessibleGrievance(id, userId);

  return prisma.grievance.update({
    where: { id },
    data: {
      status,
      resolvedAt: status === "RESOLVED" ? new Date() : null,
    },
  });
}

export async function assignGrievance(id, userId, assignedToId) {
  const { permissions } = await getEffectivePermissions(userId);

  if (
    !hasAnyPermission(permissions, [
      "grievance.assign",
      "grievance.manage",
    ])
  ) {
    throw new Error("Access denied");
  }

  await findAccessibleGrievance(id, userId);

  if (assignedToId !== null && assignedToId !== undefined) {
    const { user: assignee, permissions: assigneePermissions } =
      await getEffectivePermissions(assignedToId);

    if (
      assignee.status !== "ACTIVE" ||
      !assigneePermissions.has("grievance.manage")
    ) {
      throw new Error(
        "Assignee must be an active user with grievance management permission"
      );
    }
  }

  return prisma.grievance.update({
    where: { id },
    data: { assignedToId: assignedToId || null },
  });
}
