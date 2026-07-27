import "dotenv/config";

import bcrypt from "bcryptjs";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {

  console.log("Seeding database...");

  /*
  |--------------------------------------------------------------------------
  | Roles
  |--------------------------------------------------------------------------
  */

  const superAdminRole = await prisma.role.upsert({
    where: {
      name: "SUPER_ADMIN",
    },
    update: {},
    create: {
      name: "SUPER_ADMIN",
      description: "System Super Administrator",
    },
  });

  const adminRole = await prisma.role.upsert({
    where: {
      name: "ADMIN",
    },
    update: {},
    create: {
      name: "ADMIN",
      description: "Administrator",
    },
  });

  const teamRole = await prisma.role.upsert({
    where: {
      name: "TEAM",
    },
    update: {},
    create: {
      name: "TEAM",
      description: "Support Team",
    },
  });

  const userRole = await prisma.role.upsert({
    where: {
      name: "USER",
    },
    update: {},
    create: {
      name: "USER",
      description: "End User",
    },
  });

  /*
  |--------------------------------------------------------------------------
  | Permissions
  |--------------------------------------------------------------------------
  */

  const permissions = [
    "USER_VIEW",
    "USER_CREATE",
    "USER_UPDATE",
    "USER_DELETE",

    "TEAM_VIEW",
    "TEAM_CREATE",
    "TEAM_UPDATE",
    "TEAM_DELETE",

    "TICKET_VIEW",
    "TICKET_CREATE",
    "TICKET_UPDATE",
    "TICKET_DELETE",

    "REPORT_VIEW",
    "DASHBOARD_VIEW",
    "SYSTEM_ADMIN",
  ];

  for (const permission of permissions) {

    await prisma.permission.upsert({

      where: {
        name: permission,
      },

      update: {},

      create: {
        name: permission,
      },

    });

  }


  /*
|--------------------------------------------------------------------------
| Department
|--------------------------------------------------------------------------
*/

const itDepartment = await prisma.department.upsert({
  where: {
    name: "Information Technology",
  },
  update: {},
  create: {
    name: "Information Technology",
    description: "IT Department",
  },
});

/*
|--------------------------------------------------------------------------
| Teams
|--------------------------------------------------------------------------
*/

await prisma.team.upsert({
  where: {
    name: "Infrastructure",
  },
  update: {},
  create: {
    name: "Infrastructure",
    description: "Infrastructure Team",
    departmentId: itDepartment.id,
  },
});

await prisma.team.upsert({
  where: {
    name: "Application Support",
  },
  update: {},
  create: {
    name: "Application Support",
    description: "Application Support Team",
    departmentId: itDepartment.id,
  },
});

await prisma.team.upsert({
  where: {
    name: "Database",
  },
  update: {},
  create: {
    name: "Database",
    description: "Database Team",
    departmentId: itDepartment.id,
  },
});

  /*
  |--------------------------------------------------------------------------
  | Super Admin User
  |--------------------------------------------------------------------------
  */

  const password = await bcrypt.hash(
    "Admin@123",
    10
  );

  await prisma.user.upsert({

    where: {
      email: "admin@dcbbank.com",
    },

    update: {},

    create: {

      name: "System Administrator",

      email: "admin@dcbbank.com",

      passwordHash: password,

      roleId: superAdminRole.id,

    },

  });

  console.log("");
  console.log("======================================");
  console.log("Database Seed Completed Successfully");
  console.log("======================================");
  console.log("");
  console.log("Login Credentials");
  console.log("-------------------------------");
  console.log("Email    : admin@dcbbank.com");
  console.log("Password : Admin@123");
  console.log("");

}

main()
  .catch((error) => {

    console.error(error);

    process.exit(1);

  })
  .finally(async () => {

    await prisma.$disconnect();

  });


  await prisma.slaPolicy.upsert({
  where: { priority: "LOW" },
  update: {},
  create: {
    priority: "LOW",
    responseMinutes: 240,
    resolutionMinutes: 1440,
  },
});

await prisma.slaPolicy.upsert({
  where: { priority: "MEDIUM" },
  update: {},
  create: {
    priority: "MEDIUM",
    responseMinutes: 120,
    resolutionMinutes: 720,
  },
});

await prisma.slaPolicy.upsert({
  where: { priority: "HIGH" },
  update: {},
  create: {
    priority: "HIGH",
    responseMinutes: 60,
    resolutionMinutes: 240,
  },
});

await prisma.slaPolicy.upsert({
  where: { priority: "CRITICAL" },
  update: {},
  create: {
    priority: "CRITICAL",
    responseMinutes: 15,
    resolutionMinutes: 60,
  },
});