
import "dotenv/config";

import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // ------------------------------------------
  // Roles
  // ------------------------------------------

  const superAdminRole = await prisma.role.upsert({
    where: { name: "SUPER_ADMIN" },
    update: {},
    create: {
      name: "SUPER_ADMIN",
      description: "System Super Administrator",
    },
  });

  await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: {
      name: "ADMIN",
      description: "Administrator",
    },
  });

  await prisma.role.upsert({
    where: { name: "TEAM" },
    update: {},
    create: {
      name: "TEAM",
      description: "Support Team",
    },
  });

  await prisma.role.upsert({
    where: { name: "USER" },
    update: {},
    create: {
      name: "USER",
      description: "End User",
    },
  });

  // ------------------------------------------
  // Permission Modules
  // ------------------------------------------

  const modules = [
    {
      key: "DASHBOARD",
      name: "Dashboard",
      description: "Dashboard access",
      sortOrder: 1,
    },
    {
      key: "TICKETS",
      name: "Tickets",
      description: "Ticket creation and management",
      sortOrder: 2,
    },
    {
      key: "GRIEVANCES",
      name: "Grievances",
      description: "Grievance submission and management",
      sortOrder: 3,
    },
    {
      key: "REPORTS",
      name: "Reports",
      description: "Reports and analytics",
      sortOrder: 4,
    },
    {
      key: "USERS",
      name: "Users",
      description: "User management",
      sortOrder: 5,
    },
    {
      key: "ORGANIZATION",
      name: "Organization",
      description: "Department and team management",
      sortOrder: 6,
    },
    {
      key: "ROLES",
      name: "Roles",
      description: "Legacy role management",
      sortOrder: 7,
    },
    {
      key: "PERMISSION_SETS",
      name: "Permission Sets",
      description: "Permission set configuration and assignment",
      sortOrder: 8,
    },
    {
      key: "NOTIFICATIONS",
      name: "Notifications",
      description: "Notification access and sending",
      sortOrder: 9,
    },
    {
      key: "AUDIT",
      name: "Audit Logs",
      description: "Audit and system activity access",
      sortOrder: 10,
    },
    {
      key: "SYSTEM",
      name: "System Administration",
      description: "System-level administration",
      sortOrder: 11,
    },
  ];

  const moduleRecords = {};

  for (const module of modules) {
    moduleRecords[module.key] = await prisma.permissionModule.upsert({
      where: { key: module.key },
      update: {
        name: module.name,
        description: module.description,
        sortOrder: module.sortOrder,
      },
      create: module,
    });
  }

  // ------------------------------------------
  // Permissions
  // ------------------------------------------

  const permissionDefinitions = [
    // Dashboard
    "dashboard.view",

    // Users
    "user.view",
    "user.create",
    "user.update",
    "user.deactivate",

    // Organization
    "department.view",
    "department.create",
    "department.update",
    "department.deactivate",
    "team.view",
    "team.create",
    "team.update",
    "team.deactivate",

    // Legacy Roles
    "role.view",
    "role.create",
    "role.update",
    "role.deactivate",

    // Permission Set Management
    "permission.view",
    "permission.create",
    "permission.update",
    "permission.deactivate",
    "permission.assign",
    "permission_set.view",
    "permission_set.create",
    "permission_set.update",
    "permission_set.deactivate",
    "permission_set.assign",

    // Tickets
        // Tickets
    "ticket.view",
    "ticket.view_all",
    "ticket.create",
    "ticket.update",
    "ticket.assign",
    "ticket.resolve",
    "ticket.close",
    "ticket.comment",
    "ticket.internal_comment",
    "ticket.attachment",

    // Reports
    "report.view",
    "report.export",
    "report.executive_dashboard.view",

    // Grievances
    "grievance.view",
    "grievance.create",
    "grievance.reply",
    "grievance.update",
    "grievance.assign",
    "grievance.manage",

    // Notifications
    "notification.view",
    "notification.send",

    // Audit
    "audit.view",

    // System
    "system.admin",
  ];

  function getModuleKey(permission) {
    if (permission.startsWith("dashboard.")) return "DASHBOARD";
    if (permission.startsWith("ticket.")) return "TICKETS";
    if (permission.startsWith("grievance.")) return "GRIEVANCES";
    if (permission.startsWith("report.")) return "REPORTS";
    if (permission.startsWith("user.")) return "USERS";

    if (
      permission.startsWith("department.") ||
      permission.startsWith("team.")
    ) {
      return "ORGANIZATION";
    }

    if (permission.startsWith("role.")) return "ROLES";

    if (
      permission.startsWith("permission.") ||
      permission.startsWith("permission_set.")
    ) {
      return "PERMISSION_SETS";
    }

    if (permission.startsWith("notification.")) return "NOTIFICATIONS";
    if (permission.startsWith("audit.")) return "AUDIT";

    return "SYSTEM";
  }

  const permissionRecords = [];

  for (const permission of permissionDefinitions) {
    const moduleKey = getModuleKey(permission);

    const permissionRecord = await prisma.permission.upsert({
      where: { name: permission },
      update: {
        moduleId: moduleRecords[moduleKey].id,
      },
      create: {
        name: permission,
        moduleId: moduleRecords[moduleKey].id,
      },
    });

    permissionRecords.push(permissionRecord);
  }

  // ------------------------------------------
  // Legacy SUPER_ADMIN Role Permissions
  // Preserve until authorization migration
  // is fully tested.
  // ------------------------------------------

  for (const permission of permissionRecords) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: superAdminRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: superAdminRole.id,
        permissionId: permission.id,
      },
    });
  }

  console.log(
    `Created/updated ${Object.keys(moduleRecords).length} permission modules`
  );

  console.log(
    `Created/updated ${permissionRecords.length} permissions`
  );

  // ------------------------------------------
  // Department
  // ------------------------------------------

  const itDepartment = await prisma.department.upsert({
    where: { name: "Information Technology" },
    update: {},
    create: {
      name: "Information Technology",
      description: "IT Department",
    },
  });

  // ------------------------------------------
  // Teams
  // ------------------------------------------

  const teams = [
    {
      name: "Infrastructure",
      description: "Infrastructure Team",
    },
    {
      name: "Application Support",
      description: "Application Support Team",
    },
    {
      name: "Database",
      description: "Database Team",
    },
  ];

  for (const team of teams) {
    await prisma.team.upsert({
      where: { name: team.name },
      update: {},
      create: {
        ...team,
        departmentId: itDepartment.id,
      },
    });
  }

  // ------------------------------------------
  // Super Admin User
  // ------------------------------------------

  const password = await bcrypt.hash("Admin@123", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@dcbbank.com" },
    update: {
      roleId: superAdminRole.id,
    },
    create: {
      name: "System Administrator",
      email: "admin@dcbbank.com",
      passwordHash: password,
      roleId: superAdminRole.id,
    },
  });

  // ------------------------------------------
  // Initial System Administrator Permission Set
  // ------------------------------------------

  const systemAdminSet = await prisma.permissionSet.upsert({
    where: { name: "System Administrator" },
    update: {
      description: "Full system administration access",
      active: true,
    },
    create: {
      name: "System Administrator",
      description: "Full system administration access",
      active: true,
    },
  });

  // Refresh permissions assigned to this set
  await prisma.permissionSetPermission.deleteMany({
    where: {
      permissionSetId: systemAdminSet.id,
    },
  });

  await prisma.permissionSetPermission.createMany({
    data: permissionRecords.map((permission) => ({
      permissionSetId: systemAdminSet.id,
      permissionId: permission.id,
    })),
    skipDuplicates: true,
  });

  // Assign Permission Set to administrator
  await prisma.userPermissionSet.upsert({
    where: {
      userId_permissionSetId: {
        userId: adminUser.id,
        permissionSetId: systemAdminSet.id,
      },
    },
    update: {},
    create: {
      userId: adminUser.id,
      permissionSetId: systemAdminSet.id,
    },
  });

  console.log("System Administrator Permission Set assigned");

  // ------------------------------------------
  // SLA Policies
  // ------------------------------------------

  const slaPolicies = [
    {
      priority: "LOW",
      responseMinutes: 240,
      resolutionMinutes: 1440,
    },
    {
      priority: "MEDIUM",
      responseMinutes: 120,
      resolutionMinutes: 720,
    },
    {
      priority: "HIGH",
      responseMinutes: 60,
      resolutionMinutes: 240,
    },
    {
      priority: "CRITICAL",
      responseMinutes: 15,
      resolutionMinutes: 60,
    },
  ];

  for (const policy of slaPolicies) {
    await prisma.slaPolicy.upsert({
      where: { priority: policy.priority },
      update: {},
      create: policy,
    });
  }

  // ------------------------------------------
  // Verification
  // ------------------------------------------

  const assignedCount = await prisma.rolePermission.count({
    where: {
      roleId: superAdminRole.id,
    },
  });

  const permissionSetCount =
    await prisma.permissionSetPermission.count({
      where: {
        permissionSetId: systemAdminSet.id,
      },
    });

  const userPermissionSetCount =
    await prisma.userPermissionSet.count({
      where: {
        userId: adminUser.id,
      },
    });

  console.log("");
  console.log("======================================");
  console.log("Database Seed Completed Successfully");
  console.log("======================================");
  console.log(`SUPER_ADMIN permissions: ${assignedCount}`);
  console.log(
    `System Administrator Permission Set permissions: ${permissionSetCount}`
  );
  console.log(
    `Administrator assigned Permission Sets: ${userPermissionSetCount}`
  );
  console.log("Email: admin@dcbbank.com");
  console.log("Password: Admin@123");
  console.log("");
}

main()
  .catch((error) => {
    console.error("Database seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
