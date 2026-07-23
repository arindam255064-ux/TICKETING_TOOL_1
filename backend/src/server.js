import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { init, run, get, all } from "./db.js";
import { authenticate, authorize } from "./auth.js";
import path from "path";
import fs from "fs";
import upload from "./upload.js";
import {
  sendEmail,
  verifyEmailService
} from "./mailer.js";
import { v4 as uuidv4 } from "uuid";
const app = express();
const uploadDirectory = path.resolve("uploads");

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, {
    recursive: true
  });
}
const RESPONSE_TIME_MINUTES = 15;
const ESCALATION_CHECK_INTERVAL_MS = 60 * 1000;
const SLA_CHECK_INTERVAL_MS = 60 * 1000;



/*
|--------------------------------------------------------------------------
| Middleware
|--------------------------------------------------------------------------
*/

app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
  })
);

app.use(express.json());
app.use(morgan("dev"));

/*
|--------------------------------------------------------------------------
| Helper Functions
|--------------------------------------------------------------------------
*/

function createEscalationDeadline() {
  return new Date(
    Date.now() + RESPONSE_TIME_MINUTES * 60 * 1000
  ).toISOString();
}

function canAccessTicket(user, ticket) {
  if (
    user.role === "ADMIN" ||
    user.role === "SUPER_ADMIN"
  ) {
    return true;
  }

  if (
    user.role === "USER" &&
    Number(ticket.raised_by) === Number(user.id)
  ) {
    return true;
  }

  if (
    user.role === "TEAM" &&
    Number(ticket.assigned_team_id) === Number(user.teamId)
  ) {
    return true;
  }

  return false;
}

async function audit(
  actorId,
  action,
  entityType,
  entityId,
  details = {}
) {
  return run(
    `INSERT INTO audit_logs (
      actor_id,
      action,
      entity_type,
      entity_id,
      details
    ) VALUES (?, ?, ?, ?, ?)`,
    [
      actorId,
      action,
      entityType,
      entityId,
      JSON.stringify(details)
    ]
  );
}

async function recordTicketActivity(
  ticketId,
  actorId,
  action,
  details = {}
) {
  return run(
    `INSERT INTO ticket_activity (
      ticket_id,
      actor_id,
      action,
      details
    ) VALUES (?, ?, ?, ?)`,
    [
      ticketId,
      actorId,
      action,
      JSON.stringify(details)
    ]
  );
}


async function calculateSlaDeadlines(
  priority
) {
  const policy = await get(
    `SELECT
      response_minutes,
      resolution_minutes
    FROM sla_policies
    WHERE priority = ?
      AND active = 1`,
    [priority]
  );

  if (!policy) {
    throw new Error(
      `No active SLA policy configured for priority ${priority}`
    );
  }

  const now = Date.now();

  return {
    responseDueAt: new Date(
      now +
        Number(policy.response_minutes) *
          60 *
          1000
    ).toISOString(),

    resolutionDueAt: new Date(
      now +
        Number(policy.resolution_minutes) *
          60 *
          1000
    ).toISOString()
  };
}

async function createNotification({
  userId = null,
  teamId = null,
  ticketId = null,
  type,
  title,
  message
}) {
  return run(
    `INSERT INTO notifications (
      user_id,
      team_id,
      ticket_id,
      type,
      title,
      message,
      is_read
    ) VALUES (?, ?, ?, ?, ?, ?, 0)`,
    [
      userId,
      teamId,
      ticketId,
      type,
      title,
      message
    ]
  );
}

async function createNotificationForRoles(
  roles,
  title,
  message,
  ticketId = null,
  type = "GENERAL"
) {
  const users = await all(
    `SELECT id
     FROM users
     WHERE role IN (${roles.map(() => "?").join(",")})
       AND active = 1`,
    roles
  );

  for (const user of users) {
    await createNotification({
      userId: user.id,
      ticketId,
      type,
      title,
      message
    });
  }
}

/*
|--------------------------------------------------------------------------
| Escalation Service
|--------------------------------------------------------------------------
*/

async function checkTicketEscalations() {
  try {
    const overdueTickets = await all(
      `SELECT
        tk.id,
        tk.ticket_no,
        tk.assigned_team_id,
        tk.escalation_due_at,
        tm.name AS team_name
      FROM tickets tk
      LEFT JOIN teams tm
        ON tm.id = tk.assigned_team_id
      WHERE tk.first_response_at IS NULL
        AND tk.escalated_at IS NULL
        AND tk.escalation_due_at IS NOT NULL
        AND datetime(tk.escalation_due_at) <= datetime('now')
        AND tk.status NOT IN (
          'RESOLVED',
          'CLOSED',
          'REJECTED'
        )`
    );

    for (const ticket of overdueTickets) {
      const message =
        "No reaction from the concerned team regarding this issue. " +
        "Escalation forwarded to the authority.";

      const updateResult = await run(
        `UPDATE tickets
         SET
           escalated_at = CURRENT_TIMESTAMP,
           escalation_level = 1,
           escalation_message = ?,
           updated_at = CURRENT_TIMESTAMP
         WHERE id = ?
           AND first_response_at IS NULL
           AND escalated_at IS NULL`,
        [
          message,
          ticket.id
        ]
      );

      /*
       * Avoid duplicate audit logs when another checker
       * already escalated the ticket.
       */
      if (updateResult.changes > 0) {
        await audit(
          null,
          "AUTO_ESCALATION",
          "TICKET",
          ticket.id,
          {
            ticketNo: ticket.ticket_no,
            assignedTeamId: ticket.assigned_team_id,
            assignedTeamName: ticket.team_name,
            escalationLevel: 1,
            reason: `No concerned-team response within ${RESPONSE_TIME_MINUTES} minutes`
          }
        );

        await createNotificationForRoles(
          ["ADMIN", "SUPER_ADMIN"],
          "Ticket Escalated",
          `${ticket.ticket_no} has been automatically escalated.`,
          ticket.id,
          "AUTO_ESCALATION"
        );

        console.log(
          `Ticket ${ticket.ticket_no} escalated due to no team response`
        );
      }
    }
  } catch (error) {
    console.error(
      "Escalation checker error:",
      error
    );
  }
}


async function checkSlaBreaches() {
  try {
    const responseBreaches = await all(
      `SELECT
        id,
        ticket_no,
        assigned_team_id,
        response_due_at
      FROM tickets
      WHERE first_response_at IS NULL
        AND response_due_at IS NOT NULL
        AND response_sla_breached = 0
        AND datetime(response_due_at)
          <= datetime('now')
        AND status NOT IN (
          'RESOLVED',
          'CLOSED',
          'REJECTED'
        )`
    );

    for (const ticket of responseBreaches) {
      const updateResult = await run(
        `UPDATE tickets
         SET
           response_sla_breached = 1,
           updated_at = CURRENT_TIMESTAMP
         WHERE id = ?
           AND response_sla_breached = 0
           AND first_response_at IS NULL`,
        [ticket.id]
      );

      if (updateResult.changes > 0) {
        await recordTicketActivity(
          ticket.id,
          null,
          "RESPONSE_SLA_BREACHED",
          {
            responseDueAt:
              ticket.response_due_at
          }
        );

        await createNotification({
          teamId: ticket.assigned_team_id,
          ticketId: ticket.id,
          type: "RESPONSE_SLA_BREACHED",
          title: "Response SLA breached",
          message:
            `Response SLA has been breached for ${ticket.ticket_no}.`
        });

        await createNotificationForRoles(
          ["ADMIN", "SUPER_ADMIN"],
          "Response SLA breached",
          `${ticket.ticket_no} has breached response SLA.`,
          ticket.id,
          "RESPONSE_SLA_BREACHED"
        );

        await audit(
          null,
          "RESPONSE_SLA_BREACHED",
          "TICKET",
          ticket.id,
          {
            ticketNo: ticket.ticket_no,
            responseDueAt:
              ticket.response_due_at
          }
        );
      }
    }

    const resolutionBreaches = await all(
      `SELECT
        id,
        ticket_no,
        raised_by,
        assigned_team_id,
        resolution_due_at
      FROM tickets
      WHERE resolved_at IS NULL
        AND resolution_due_at IS NOT NULL
        AND resolution_sla_breached = 0
        AND datetime(resolution_due_at)
          <= datetime('now')
        AND status NOT IN (
          'RESOLVED',
          'CLOSED',
          'REJECTED'
        )`
    );

    for (const ticket of resolutionBreaches) {
      const updateResult = await run(
        `UPDATE tickets
         SET
           resolution_sla_breached = 1,
           updated_at = CURRENT_TIMESTAMP
         WHERE id = ?
           AND resolution_sla_breached = 0
           AND resolved_at IS NULL`,
        [ticket.id]
      );

      if (updateResult.changes > 0) {
        await recordTicketActivity(
          ticket.id,
          null,
          "RESOLUTION_SLA_BREACHED",
          {
            resolutionDueAt:
              ticket.resolution_due_at
          }
        );

        await createNotification({
          teamId: ticket.assigned_team_id,
          ticketId: ticket.id,
          type: "RESOLUTION_SLA_BREACHED",
          title: "Resolution SLA breached",
          message:
            `Resolution SLA has been breached for ${ticket.ticket_no}.`
        });

        await createNotification({
          userId: ticket.raised_by,
          ticketId: ticket.id,
          type: "RESOLUTION_SLA_BREACHED",
          title: "Ticket resolution delayed",
          message:
            `${ticket.ticket_no} has exceeded its resolution SLA.`
        });

        await createNotificationForRoles(
          ["ADMIN", "SUPER_ADMIN"],
          "Resolution SLA breached",
          `${ticket.ticket_no} has breached resolution SLA.`,
          ticket.id,
          "RESOLUTION_SLA_BREACHED"
        );

        await audit(
          null,
          "RESOLUTION_SLA_BREACHED",
          "TICKET",
          ticket.id,
          {
            ticketNo: ticket.ticket_no,
            resolutionDueAt:
              ticket.resolution_due_at
          }
        );
      }
    }
  } catch (error) {
    console.error(
      "SLA checker error:",
      error
    );
  }
}





/*
|--------------------------------------------------------------------------
| Health API
|--------------------------------------------------------------------------
*/

app.get("/api/health", (req, res) => {
  res.json({
    status: "UP",
    responseTimeMinutes: RESPONSE_TIME_MINUTES
  });
});

/*
|--------------------------------------------------------------------------
| Authentication
|--------------------------------------------------------------------------
*/

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const userRecord = await get(
      `SELECT
        u.*,
        t.name AS team_name
      FROM users u
      LEFT JOIN teams t
        ON t.id = u.team_id
      WHERE lower(u.email) = lower(?)
        AND u.active = 1`,
      [email.trim()]
    );

    console.log("EMAIL =", email);
console.log("PASSWORD =", password);
console.log("USER RECORD =", userRecord);

let valid = false;

if (userRecord) {
  valid = await bcrypt.compare(
    password,
    userRecord.password_hash
  );
}

console.log("PASSWORD VALID =", valid);

if (!userRecord || !valid) {
  return res.status(401).json({
    message: "Invalid credentials"
  });
}

    const user = {
      id: userRecord.id,
      name: userRecord.name,
      email: userRecord.email,
      role: userRecord.role,
      teamId: userRecord.team_id,
      teamName: userRecord.team_name
    };

    const token = jwt.sign(
      user,
      process.env.JWT_SECRET,
      {
        expiresIn: "8h"
      }
    );

    await audit(
      userRecord.id,
      "LOGIN",
      "USER",
      userRecord.id
    );

    return res.json({
      token,
      user
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Unable to login"
    });
  }
});

/*
|--------------------------------------------------------------------------
| Team APIs
|--------------------------------------------------------------------------
*/

app.get(
  "/api/teams",
  authenticate,
  async (req, res) => {
    try {
      const teams = await all(
        `SELECT
          id,
          name
        FROM teams
        WHERE active = 1
        ORDER BY name`
      );

      return res.json(teams);
    } catch (error) {
      console.error("Load teams error:", error);

      return res.status(500).json({
        message: "Unable to load teams"
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| Admin Account Management
|--------------------------------------------------------------------------
*/

app.post(
  "/api/admin/accounts",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  async (req, res) => {
    try {
      const {
        accountType,
        name,
        email,
        password,
        teamName
      } = req.body;

      if (
        !accountType ||
        !name?.trim() ||
        !email?.trim() ||
        !password
      ) {
        return res.status(400).json({
          message:
            "Account type, name, email and password are required"
        });
      }

      const allowedAccountTypes =
        req.user.role === "SUPER_ADMIN"
          ? ["USER", "TEAM", "ADMIN"]
          : ["USER", "TEAM"];

      if (
        !allowedAccountTypes.includes(
          accountType
        )
      ) {
        return res.status(400).json({
          message:
            req.user.role === "SUPER_ADMIN"
              ? "Account type must be USER, TEAM or ADMIN"
              : "Account type must be USER or TEAM"
        });
      }

      if (password.length < 8) {
        return res.status(400).json({
          message:
            "Password must contain at least 8 characters"
        });
      }

      const normalizedEmail =
        email.trim().toLowerCase();

      const existingUser = await get(
        `SELECT id
         FROM users
         WHERE lower(email) = lower(?)`,
        [normalizedEmail]
      );

      if (existingUser) {
        return res.status(409).json({
          message:
            "An account already exists with this email"
        });
      }

      let teamId = null;

      if (accountType === "TEAM") {
        if (!teamName?.trim()) {
          return res.status(400).json({
            message:
              "Team name is required for a team account"
          });
        }

        const existingTeam = await get(
          `SELECT id
           FROM teams
           WHERE lower(name) = lower(?)`,
          [teamName.trim()]
        );

        if (existingTeam) {
          return res.status(409).json({
            message:
              "A team already exists with this name"
          });
        }

        const teamResult = await run(
          `INSERT INTO teams (
            name,
            active
          ) VALUES (?, 1)`,
          [teamName.trim()]
        );

        teamId = teamResult.id;
      }

      const passwordHash = await bcrypt.hash(
        password,
        12
      );

      const userResult = await run(
        `INSERT INTO users (
          name,
          email,
          password_hash,
          role,
          team_id,
          active
        ) VALUES (?, ?, ?, ?, ?, 1)`,
        [
          name.trim(),
          normalizedEmail,
          passwordHash,
          accountType,
          teamId
        ]
      );

      const userId = userResult.id;

const resetToken = uuidv4();

const expiry = new Date(
  Date.now() +
    24 * 60 * 60 * 1000
).toISOString();

await run(
  `
  INSERT INTO password_resets (
    user_id,
    token,
    expires_at
  )
  VALUES (?, ?, ?)
  `,
  [
    userId,
    resetToken,
    expiry
  ]
);

const resetLink =
  `http://localhost:5173/reset-password/${resetToken}`;

      await sendEmail({
  to: normalizedEmail,

  subject:
    "DCB Service Desk Account Created",

  html: `
    <h2>
      Welcome to DCB Service Desk
    </h2>

    <p>
      Your account has been created.
    </p>

    <p>
      Email:
      ${normalizedEmail}
    </p>

    <p>
      Click below to set your password:
    </p>

    <p>
      <a href="${resetLink}">
        Set Password
      </a>
    </p>

    <p>
      This link expires in 24 hours.
    </p>
  `
});

// const result = await run(
//       `
//       INSERT INTO users
//       (name,email,password_hash,role,team_id)
//       VALUES (?,?,?,?,?)
//       `,
//       [
//         name,
//         normalizedEmail,
//         hashedPassword,
//         accountType,
//         teamId
//       ]
//     );

      await audit(
        req.user.id,
        "CREATE_ACCOUNT",
        "USER",
        userResult.id,
        {
          accountType,
          email: normalizedEmail,
          teamId,
          teamName:
            accountType === "TEAM"
              ? teamName.trim()
              : null
        }
      );

      return res.status(201).json({
        message:
          accountType === "TEAM"
            ? "Team and team login created successfully"
            : "User account created successfully",
        userId: userResult.id,
        teamId
      });
    } catch (error) {
      console.error(
        "Create account error:",
        error
      );

      return res.status(500).json({
        message: "Unable to create account"
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| Create Ticket
|--------------------------------------------------------------------------
*/

app.post(
  "/api/tickets",
  authenticate,
  authorize("USER", "ADMIN", "SUPER_ADMIN"),
  async (req, res) => {
    try {
      const {
        title,
        description,
        category,
        priority,
        teamId
      } = req.body;

      if (
        !title?.trim() ||
        !description?.trim() ||
        !category ||
        !priority ||
        !teamId
      ) {
        return res.status(400).json({
          message:
            "All fields, including concerned team, are required"
        });
      }

      const allowedPriorities = [
        "LOW",
        "MEDIUM",
        "HIGH",
        "CRITICAL"
      ];

      if (!allowedPriorities.includes(priority)) {
        return res.status(400).json({
          message: "Invalid priority"
        });
      }

      const team = await get(
        `SELECT
          id,
          name
        FROM teams
        WHERE id = ?
          AND active = 1`,
        [Number(teamId)]
      );

      if (!team) {
        return res.status(400).json({
          message:
            "Selected team does not exist or is inactive"
        });
      }

      const escalationDueAt =
        createEscalationDeadline();

      const {
        responseDueAt,
        resolutionDueAt
        } = await calculateSlaDeadlines(priority);

      const result = await run(
  `INSERT INTO tickets (
    title,
    description,
    category,
    priority,
    raised_by,
    assigned_team_id,
    status,
    escalation_due_at,
    escalation_level,
    response_due_at,
    resolution_due_at,
    response_sla_breached,
    resolution_sla_breached
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 0, 0)`,
  [
    title.trim(),
    description.trim(),
    category,
    priority,
    req.user.id,
    team.id,
    "ASSIGNED",
    escalationDueAt,
    responseDueAt,
    resolutionDueAt
  ]
);

      const ticketNo =
        `DCB-${new Date().getFullYear()}-${String(
          result.id
        ).padStart(6, "0")}`;

      await run(
        `UPDATE tickets
         SET ticket_no = ?
         WHERE id = ?`,
        [
          ticketNo,
          result.id
        ]
      );

      await createNotification({
  teamId: team.id,
  ticketId: result.id,
  type: "TICKET_ASSIGNED",
  title: "New ticket assigned",
  message:
    `${ticketNo} has been assigned to ${team.name}.`
});

await createNotificationForRoles(
  ["ADMIN", "SUPER_ADMIN"],
  "New ticket raised",
  `${ticketNo} has been raised and assigned to ${team.name}.`,
  result.id,
  "NEW_TICKET"
);

const teamRecipients = await all(
  `SELECT email
   FROM users
   WHERE team_id = ?
     AND role = 'TEAM'
     AND active = 1`,
  [team.id]
);

for (const recipient of teamRecipients) {
  try {
    await sendEmail({
      to: recipient.email,
      subject: `New ticket assigned: ${ticketNo}`,
      text:
        `${ticketNo} has been assigned to ${team.name}.\n\n` +
        `Title: ${title.trim()}\n` +
        `Priority: ${priority}\n` +
        `Response deadline: ${responseDueAt}\n` +
        `Resolution deadline: ${resolutionDueAt}`
    });
  } catch (emailError) {
    console.error(
      `Email failed for ${recipient.email}:`,
      emailError.message
    );
  }
}


     await recordTicketActivity(
  result.id,
  req.user.id,
  "TICKET_CREATED",
  {
    ticketNo,
    title: title.trim(),
    priority,
    assignedTeamId: team.id,
    assignedTeamName: team.name,
    responseDueAt,
    resolutionDueAt
  }
);

      await audit(
        req.user.id,
        "CREATE_TICKET",
        "TICKET",
        result.id,
        {
          ticketNo,
          assignedTeamId: team.id,
          assignedTeamName: team.name,
          escalationDueAt,
          responseTimeMinutes:
            RESPONSE_TIME_MINUTES
        }
      );

      return res.status(201).json({
        id: result.id,
        ticketNo,
        escalationDueAt,
        message:
          `Ticket raised and assigned to ${team.name}`
      });
    } catch (error) {
      console.error(
        "Create ticket error:",
        error
      );

      return res.status(500).json({
        message: "Unable to create ticket"
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| Ticket List
|--------------------------------------------------------------------------
*/

app.get(
  "/api/tickets",
  authenticate,
  async (req, res) => {
    try {
      let whereClause = "";
      let parameters = [];

      if (req.user.role === "USER") {
        whereClause =
          "WHERE tk.raised_by = ?";

        parameters = [
          req.user.id
        ];
      } else if (req.user.role === "TEAM") {
        whereClause =
          "WHERE tk.assigned_team_id = ?";

        parameters = [
          req.user.teamId
        ];
      }

      const tickets = await all(
        `SELECT
          tk.*,
          u.name AS raised_by_name,
          t.name AS assigned_team_name
        FROM tickets tk
        JOIN users u
          ON u.id = tk.raised_by
        LEFT JOIN teams t
          ON t.id = tk.assigned_team_id
        ${whereClause}
        ORDER BY tk.created_at DESC`,
        parameters
      );

      return res.json(tickets);
    } catch (error) {
      console.error(
        "Ticket list error:",
        error
      );

      return res.status(500).json({
        message: "Unable to load tickets"
      });
    }
  }
);


app.get(
  "/api/tickets/search",
  authenticate,
  async (req, res) => {
    try {
      const conditions = [];
      const parameters = [];

      if (req.user.role === "USER") {
        conditions.push("tk.raised_by = ?");
        parameters.push(req.user.id);
      } else if (req.user.role === "TEAM") {
        conditions.push(
          "tk.assigned_team_id = ?"
        );
        parameters.push(req.user.teamId);
      }

      if (req.query.q?.trim()) {
        conditions.push(
          `(
            tk.title LIKE ?
            OR tk.ticket_no LIKE ?
            OR tk.description LIKE ?
          )`
        );

        const searchValue =
          `%${req.query.q.trim()}%`;

        parameters.push(
          searchValue,
          searchValue,
          searchValue
        );
      }

      if (req.query.status) {
        conditions.push("tk.status = ?");
        parameters.push(req.query.status);
      }

      if (req.query.priority) {
        conditions.push("tk.priority = ?");
        parameters.push(req.query.priority);
      }

      if (req.query.teamId) {
        conditions.push(
          "tk.assigned_team_id = ?"
        );
        parameters.push(
          Number(req.query.teamId)
        );
      }

      if (req.query.category) {
        conditions.push("tk.category = ?");
        parameters.push(req.query.category);
      }

      if (req.query.dateFrom) {
        conditions.push(
          "date(tk.created_at) >= date(?)"
        );
        parameters.push(req.query.dateFrom);
      }

      if (req.query.dateTo) {
        conditions.push(
          "date(tk.created_at) <= date(?)"
        );
        parameters.push(req.query.dateTo);
      }

      const whereClause =
        conditions.length > 0
          ? `WHERE ${conditions.join(" AND ")}`
          : "";

      const tickets = await all(
        `SELECT
          tk.*,
          u.name AS raised_by_name,
          t.name AS assigned_team_name
        FROM tickets tk
        JOIN users u
          ON u.id = tk.raised_by
        LEFT JOIN teams t
          ON t.id = tk.assigned_team_id
        ${whereClause}
        ORDER BY tk.created_at DESC`,
        parameters
      );

      return res.json(tickets);
    } catch (error) {
      console.error(
        "Ticket search error:",
        error
      );

      return res.status(500).json({
        message: "Unable to search tickets"
      });
    }
  }
);



app.get(
  "/api/tickets/:id/activity",
  authenticate,
  async (req, res) => {
    try {
      const ticket = await get(
        `SELECT *
         FROM tickets
         WHERE id = ?`,
        [req.params.id]
      );

      if (!ticket) {
        return res.status(404).json({
          message: "Ticket not found"
        });
      }

      const hasAccess =
        req.user.role === "ADMIN" ||
        req.user.role === "SUPER_ADMIN" ||
        (
          req.user.role === "USER" &&
          Number(ticket.raised_by) ===
            Number(req.user.id)
        ) ||
        (
          req.user.role === "TEAM" &&
          Number(ticket.assigned_team_id) ===
            Number(req.user.teamId)
        );

      if (!hasAccess) {
        return res.status(403).json({
          message: "Access denied"
        });
      }

      const activities = await all(
        `SELECT
          a.id,
          a.ticket_id,
          a.actor_id,
          a.action,
          a.details,
          a.created_at,
          u.name AS actor_name,
          u.role AS actor_role
        FROM ticket_activity a
        LEFT JOIN users u
          ON u.id = a.actor_id
        WHERE a.ticket_id = ?
        ORDER BY a.created_at DESC, a.id DESC`,
        [ticket.id]
      );

      return res.json(activities);
    } catch (error) {
      console.error(
        "Load ticket activity error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to load ticket activity"
      });
    }
  }
);


app.get(
  "/api/tickets/:id/attachments",
  authenticate,
  async (req, res) => {
    try {
      const ticket = await get(
        "SELECT * FROM tickets WHERE id = ?",
        [req.params.id]
      );

      if (!ticket) {
        return res.status(404).json({
          message: "Ticket not found"
        });
      }

      const hasAccess =
        req.user.role === "ADMIN" ||
        req.user.role === "SUPER_ADMIN" ||
        (
          req.user.role === "USER" &&
          Number(ticket.raised_by) === Number(req.user.id)
        ) ||
        (
          req.user.role === "TEAM" &&
          Number(ticket.assigned_team_id) ===
            Number(req.user.teamId)
        );

      if (!hasAccess) {
        return res.status(403).json({
          message: "Access denied"
        });
      }

      const attachments = await all(
        `SELECT
          a.id,
          a.original_name,
          a.mime_type,
          a.size_bytes,
          a.created_at,
          u.name AS uploaded_by_name
        FROM ticket_attachments a
        JOIN users u
          ON u.id = a.uploaded_by
        WHERE a.ticket_id = ?
        ORDER BY a.created_at DESC`,
        [ticket.id]
      );

      return res.json(attachments);
    } catch (error) {
      console.error("Load attachments error:", error);

      return res.status(500).json({
        message: "Unable to load attachments"
      });
    }
  }
);




/*
|--------------------------------------------------------------------------
| Ticket Details
|--------------------------------------------------------------------------
*/

app.get(
  "/api/tickets/:id",
  authenticate,
  async (req, res) => {
    try {
      const ticket = await get(
        `SELECT
          tk.*,
          u.name AS raised_by_name,
          tm.name AS assigned_team_name
        FROM tickets tk
        JOIN users u
          ON u.id = tk.raised_by
        LEFT JOIN teams tm
          ON tm.id = tk.assigned_team_id
        WHERE tk.id = ?`,
        [req.params.id]
      );

      if (!ticket) {
        return res.status(404).json({
          message: "Ticket not found"
        });
      }

      if (!canAccessTicket(req.user, ticket)) {
        return res.status(403).json({
          message: "Access denied"
        });
      }

      ticket.comments = await all(
        `SELECT
          c.*,
          u.name AS user_name,
          u.role
        FROM comments c
        JOIN users u
          ON u.id = c.user_id
        WHERE c.ticket_id = ?
          AND (? != 'USER' OR c.internal = 0)
        ORDER BY c.created_at ASC`,
        [
          ticket.id,
          req.user.role
        ]
      );

      return res.json(ticket);
    } catch (error) {
      console.error(
        "Ticket details error:",
        error
      );

      return res.status(500).json({
        message: "Unable to load ticket"
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| Assign or Reassign Ticket
|--------------------------------------------------------------------------
*/

app.patch(
  "/api/tickets/:id/assign",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  async (req, res) => {
    try {
      const { teamId } = req.body;

      if (!teamId) {
        return res.status(400).json({
          message: "Team is required"
        });
      }

      const ticket = await get(
        `SELECT *
         FROM tickets
         WHERE id = ?`,
        [req.params.id]
      );

      if (!ticket) {
        return res.status(404).json({
          message: "Ticket not found"
        });
      }

      const team = await get(
        `SELECT
          id,
          name
        FROM teams
        WHERE id = ?
          AND active = 1`,
        [Number(teamId)]
      );

      if (!team) {
        return res.status(400).json({
          message:
            "Selected team does not exist or is inactive"
        });
      }

      const escalationDueAt =
        createEscalationDeadline();

      /*
       * Reassignment gives the newly assigned team
       * a fresh 15-minute response period.
       */
      await run(
        `UPDATE tickets
         SET
           assigned_team_id = ?,
           status = 'ASSIGNED',
           first_response_at = NULL,
           escalation_due_at = ?,
           escalated_at = NULL,
           escalation_level = 0,
           escalation_message = NULL,
           updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [
          team.id,
          escalationDueAt,
          req.params.id
        ]
      );


      await recordTicketActivity(
  ticket.id,
  req.user.id,
  "TEAM_ASSIGNED",
  {
    oldTeamId:
      ticket.assigned_team_id,

    newTeamId:
      req.body.teamId
  }
);

      await audit(
        req.user.id,
        "ASSIGN_TICKET",
        "TICKET",
        Number(req.params.id),
        {
          oldTeamId: ticket.assigned_team_id,
          newTeamId: team.id,
          newTeamName: team.name,
          escalationDueAt,
          responseTimerRestarted: true
        }
      );

      

      return res.json({
        message:
          `Ticket assigned to ${team.name}. Response timer restarted.`,
        escalationDueAt
      });
    } catch (error) {
      console.error(
        "Assign ticket error:",
        error
      );

      return res.status(500).json({
        message: "Unable to assign ticket"
      });
    }
  }
);




/*
|--------------------------------------------------------------------------
| Update Ticket Status
|--------------------------------------------------------------------------
*/

app.patch(
  "/api/tickets/:id/status",
  authenticate,
  authorize(
    "ADMIN",
    "SUPER_ADMIN",
    "TEAM"
  ),
  async (req, res) => {
    try {
      const allowedStatuses = [
        "OPEN",
        "ASSIGNED",
        "IN_PROGRESS",
        "ON_HOLD",
        "RESOLVED",
        "CLOSED",
        "REJECTED"
      ];

      const { status } = req.body;

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          message: "Invalid status"
        });
      }

      const ticket = await get(
        `SELECT *
         FROM tickets
         WHERE id = ?`,
        [req.params.id]
      );

      if (!ticket) {
        return res.status(404).json({
          message: "Ticket not found"
        });
      }

      if (
        req.user.role === "TEAM" &&
        Number(ticket.assigned_team_id) !==
          Number(req.user.teamId)
      ) {
        return res.status(403).json({
          message:
            "This ticket is not assigned to your team"
        });
      }

      /*
       * Only a concerned-team action counts as
       * the team's first response.
       */
      await run(
        `UPDATE tickets
         SET
           status = ?,
           updated_at = CURRENT_TIMESTAMP,

           first_response_at =
             CASE
               WHEN ? = 'TEAM'
                    AND first_response_at IS NULL
               THEN CURRENT_TIMESTAMP
               ELSE first_response_at
             END,

           resolved_at =
             CASE
               WHEN ? = 'RESOLVED'
               THEN CURRENT_TIMESTAMP
               ELSE resolved_at
             END

         WHERE id = ?`,
        [
          status,
          req.user.role,
          status,
          req.params.id
        ]
      );

      await recordTicketActivity(
        ticket.id,
        req.user.id,
        "STATUS_CHANGED",
        {
            from: ticket.status,
            to: status
        }
        );


        /*
        |--------------------------------------------------------------------------
        | Notifications
        |--------------------------------------------------------------------------
        */

        await createNotification({
          userId: ticket.raised_by,
          ticketId: ticket.id,
          type: "STATUS_CHANGED",
          title: "Ticket status updated",
          message:
            `${ticket.ticket_no} status changed from ${ticket.status} to ${status}`
        });

        if (
          ticket.assigned_team_id &&
          req.user.role !== "TEAM"
        ) {
          await createNotification({
            teamId: ticket.assigned_team_id,
            ticketId: ticket.id,
            type: "STATUS_CHANGED",
            title: "Ticket status updated",
            message:
              `${ticket.ticket_no} status changed to ${status}`
          });
        }

        await createNotificationForRoles(
          ["ADMIN", "SUPER_ADMIN"],
          "Ticket status updated",
          `${ticket.ticket_no} changed from ${ticket.status} to ${status}`,
          ticket.id,
          "STATUS_CHANGED"
        );

      await audit(
        req.user.id,
        "CHANGE_STATUS",
        "TICKET",
        ticket.id,
        {
          from: ticket.status,
          to: status,
          countedAsTeamResponse:
            req.user.role === "TEAM" &&
            !ticket.first_response_at
        }
      );

      return res.json({
        message: "Ticket status updated"
      });
    } catch (error) {
      console.error(
        "Update status error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to update ticket status"
      });
    }
  }
);






app.get(
  "/api/attachments/:id/download",
  authenticate,
  async (req, res) => {
    try {
      const attachment = await get(
        `SELECT
          a.*,
          tk.raised_by,
          tk.assigned_team_id
        FROM ticket_attachments a
        JOIN tickets tk
          ON tk.id = a.ticket_id
        WHERE a.id = ?`,
        [req.params.id]
      );

      if (!attachment) {
        return res.status(404).json({
          message: "Attachment not found"
        });
      }

      const hasAccess =
        req.user.role === "ADMIN" ||
        req.user.role === "SUPER_ADMIN" ||
        (
          req.user.role === "USER" &&
          Number(attachment.raised_by) === Number(req.user.id)
        ) ||
        (
          req.user.role === "TEAM" &&
          Number(attachment.assigned_team_id) ===
            Number(req.user.teamId)
        );

      if (!hasAccess) {
        return res.status(403).json({
          message: "Access denied"
        });
      }

      const filePath = path.resolve(
        "uploads",
        attachment.stored_name
      );

      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          message: "File not found on the server"
        });
      }

      return res.download(
        filePath,
        attachment.original_name
      );
    } catch (error) {
      console.error("Download attachment error:", error);

      return res.status(500).json({
        message: "Unable to download attachment"
      });
    }
  }
);


/*
|--------------------------------------------------------------------------
| Add Ticket Comment
|--------------------------------------------------------------------------
*/

app.post(
  "/api/tickets/:id/comments",
  authenticate,
  async (req, res) => {
    try {
      const { comment, internal } = req.body;

      if (!comment?.trim()) {
        return res.status(400).json({
          message: "Comment is required"
        });
      }

      const ticket = await get(
        `SELECT *
         FROM tickets
         WHERE id = ?`,
        [req.params.id]
      );

      if (!ticket) {
        return res.status(404).json({
          message: "Ticket not found"
        });
      }

      if (!canAccessTicket(req.user, ticket)) {
        return res.status(403).json({
          message: "Access denied"
        });
      }

      const internalComment =
        req.user.role === "USER"
          ? 0
          : internal
            ? 1
            : 0;

      const result = await run(
        `INSERT INTO comments (
          ticket_id,
          user_id,
          comment,
          internal
        ) VALUES (?, ?, ?, ?)`,
        [
          ticket.id,
          req.user.id,
          comment.trim(),
          internalComment
        ]
      );

      await recordTicketActivity(
  ticket.id,
  req.user.id,
  "COMMENT_ADDED",
  {
    comment:
      req.body.comment
  }
);

      /*
       * The concerned team's first comment counts
       * as its first response.
       *
       * COALESCE prevents later comments from changing
       * the original first-response timestamp.
       */
      if (req.user.role === "TEAM") {
        await run(
          `UPDATE tickets
           SET
             first_response_at = COALESCE(
               first_response_at,
               CURRENT_TIMESTAMP
             ),
             updated_at = CURRENT_TIMESTAMP
           WHERE id = ?
             AND assigned_team_id = ?`,
          [
            ticket.id,
            req.user.teamId
          ]
        );
      }

      await audit(
        req.user.id,
        "ADD_COMMENT",
        "TICKET",
        ticket.id,
        {
          commentId: result.id,
          internal: internalComment,
          countedAsTeamResponse:
            req.user.role === "TEAM" &&
            !ticket.first_response_at
        }
      );

      return res.status(201).json({
        message: "Comment added"
      });
    } catch (error) {
      console.error(
        "Add comment error:",
        error
      );

      return res.status(500).json({
        message: "Unable to add comment"
      });
    }
  }
);


app.patch(
  "/api/admin/tickets/:id",
  authenticate,
  authorize("SUPER_ADMIN"),
  async (req, res) => {
    try {
      const {
        teamId,
        priority,
        status,
        adminRemark
      } = req.body;

      const allowedPriorities = [
        "LOW",
        "MEDIUM",
        "HIGH",
        "CRITICAL"
      ];

      const allowedStatuses = [
        "OPEN",
        "ASSIGNED",
        "IN_PROGRESS",
        "ON_HOLD",
        "RESOLVED",
        "CLOSED",
        "REJECTED"
      ];

      if (!allowedPriorities.includes(priority)) {
        return res.status(400).json({
          message: "Invalid priority"
        });
      }

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          message: "Invalid status"
        });
      }

      const ticket = await get(
        "SELECT * FROM tickets WHERE id = ?",
        [req.params.id]
      );

      if (!ticket) {
        return res.status(404).json({
          message: "Ticket not found"
        });
      }

      const team = await get(
        `SELECT id, name
         FROM teams
         WHERE id = ?
           AND active = 1`,
        [teamId]
      );

      if (!team) {
        return res.status(400).json({
          message: "Selected concerned team does not exist"
        });
      }

      const teamChanged =
        Number(ticket.assigned_team_id) !==
        Number(teamId);

      const priorityChanged =
  ticket.priority !== priority;

let responseDueAt =
  ticket.response_due_at;

let resolutionDueAt =
  ticket.resolution_due_at;

if (priorityChanged) {
  const deadlines =
    await calculateSlaDeadlines(priority);

  responseDueAt =
    deadlines.responseDueAt;

  resolutionDueAt =
    deadlines.resolutionDueAt;
}

      let escalationDueAt =
        ticket.escalation_due_at;

      if (teamChanged) {
        escalationDueAt =
          createEscalationDeadline();
      }

      await run(
  `UPDATE tickets
   SET
     assigned_team_id = ?,
     priority = ?,
     status = ?,
     admin_remark = ?,

     response_due_at = ?,
     resolution_due_at = ?,

     response_sla_breached =
       CASE
         WHEN ? = 1
         THEN 0
         ELSE response_sla_breached
       END,

     resolution_sla_breached =
       CASE
         WHEN ? = 1
         THEN 0
         ELSE resolution_sla_breached
       END,

     updated_at = CURRENT_TIMESTAMP,

     first_response_at =
       CASE
         WHEN ? = 1
         THEN NULL
         ELSE first_response_at
       END,

     escalation_due_at =
       CASE
         WHEN ? = 1
         THEN ?
         ELSE escalation_due_at
       END,

     escalated_at =
       CASE
         WHEN ? = 1
         THEN NULL
         ELSE escalated_at
       END,

     escalation_level =
       CASE
         WHEN ? = 1
         THEN 0
         ELSE escalation_level
       END,

     escalation_message =
       CASE
         WHEN ? = 1
         THEN NULL
         ELSE escalation_message
       END

   WHERE id = ?`,
  [
    team.id,
    priority,
    status,
    adminRemark?.trim() || null,

    responseDueAt,
    resolutionDueAt,

    priorityChanged ? 1 : 0,
    priorityChanged ? 1 : 0,

    teamChanged ? 1 : 0,

    teamChanged ? 1 : 0,
    escalationDueAt,

    teamChanged ? 1 : 0,
    teamChanged ? 1 : 0,
    teamChanged ? 1 : 0,

    req.params.id
  ]
);

      await recordTicketActivity(
  ticket.id,
  req.user.id,
  "SUPER_ADMIN_UPDATED_TICKET",
  {
    oldTeamId:
      ticket.assigned_team_id,

    newTeamId:
      team.id,

    oldPriority:
      ticket.priority,

    newPriority:
      priority,

    oldStatus:
      ticket.status,

    newStatus:
      status
  }
);

      await audit(
        req.user.id,
        "SUPER_ADMIN_UPDATE_TICKET",
        "TICKET",
        ticket.id,
        {
          oldTeamId: ticket.assigned_team_id,
          newTeamId: team.id,
          oldPriority: ticket.priority,
          newPriority: priority,
          oldStatus: ticket.status,
          newStatus: status,
          adminRemark: adminRemark?.trim() || null,
          responseTimerRestarted: teamChanged
        }
      );

      return res.json({
        message: "Ticket updated successfully"
      });
    } catch (error) {
      console.error("Admin ticket update error:", error);

      return res.status(500).json({
        message: "Unable to update ticket"
      });
    }
  }
);




/*
|--------------------------------------------------------------------------
| Dashboard
|--------------------------------------------------------------------------
*/

app.get(
  "/api/dashboard",
  authenticate,
  async (req, res) => {
    try {
      let whereClause = "";
      let parameters = [];

      if (req.user.role === "USER") {
        whereClause =
          "WHERE raised_by = ?";

        parameters = [
          req.user.id
        ];
      } else if (req.user.role === "TEAM") {
        whereClause =
          "WHERE assigned_team_id = ?";

        parameters = [
          req.user.teamId
        ];
      }

      const rows = await all(
        `SELECT
          status,
          COUNT(*) AS count
        FROM tickets
        ${whereClause}
        GROUP BY status`,
        parameters
      );

      const total = rows.reduce(
        (sum, row) =>
          sum + Number(row.count),
        0
      );

      const escalationWhereClause =
        whereClause
          ? `${whereClause} AND escalated_at IS NOT NULL`
          : "WHERE escalated_at IS NOT NULL";

      const escalationResult = await get(
        `SELECT COUNT(*) AS count
         FROM tickets
         ${escalationWhereClause}`,
        parameters
      );

      return res.json({
        total,
        escalated:
          Number(escalationResult?.count) || 0,
        byStatus: rows
      });
    } catch (error) {
      console.error(
        "Dashboard error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to load dashboard"
      });
    }
  }
);




app.get(
  "/api/admin/users",
  authenticate,
  authorize("SUPER_ADMIN"),
  async (req, res) => {
    try {
      const users = await all(`
        SELECT
          u.id,
          u.name,
          u.email,
          u.role,
          u.team_id,
          u.active,
          u.created_at,
          t.name AS team_name
        FROM users u
        LEFT JOIN teams t
          ON t.id = u.team_id
        ORDER BY u.created_at DESC, u.id DESC
      `);

      return res.json(users);
    } catch (error) {
      console.error("Load users error:", error);

      return res.status(500).json({
        message: "Unable to load users"
      });
    }
  }
);



app.get(
  "/api/admin/users/:id",
  authenticate,
  authorize("SUPER_ADMIN"),
  async (req, res) => {
    try {
      const user = await get(
        `SELECT
          u.id,
          u.name,
          u.email,
          u.role,
          u.team_id,
          u.active,
          u.created_at,
          t.name AS team_name
        FROM users u
        LEFT JOIN teams t
          ON t.id = u.team_id
        WHERE u.id = ?`,
        [req.params.id]
      );

      if (!user) {
        return res.status(404).json({
          message: "User not found"
        });
      }

      return res.json(user);
    } catch (error) {
      console.error("Load user error:", error);

      return res.status(500).json({
        message: "Unable to load user"
      });
    }
  }
);


app.patch(
  "/api/admin/users/:id",
  authenticate,
  authorize("SUPER_ADMIN"),
  async (req, res) => {
    try {
      const {
        name,
        email,
        role,
        teamId,
        active
      } = req.body;

      const allowedRoles = [
        "USER",
        "TEAM",
        "ADMIN",
        "SUPER_ADMIN"
      ];

      if (
        !name?.trim() ||
        !email?.trim() ||
        !allowedRoles.includes(role)
      ) {
        return res.status(400).json({
          message: "Valid name, email and role are required"
        });
      }

      const existingUser = await get(
        "SELECT * FROM users WHERE id = ?",
        [req.params.id]
      );

      if (!existingUser) {
        return res.status(404).json({
          message: "User not found"
        });
      }

      const duplicateEmail = await get(
        `SELECT id
         FROM users
         WHERE lower(email) = lower(?)
           AND id != ?`,
        [
          email.trim(),
          req.params.id
        ]
      );

      if (duplicateEmail) {
        return res.status(409).json({
          message: "Another account already uses this email"
        });
      }

      if (
        Number(req.params.id) === Number(req.user.id) &&
        Number(active) === 0
      ) {
        return res.status(400).json({
          message: "You cannot deactivate your own account"
        });
      }

      let finalTeamId = null;

      if (role === "TEAM") {
        if (!teamId) {
          return res.status(400).json({
            message: "A team must be selected for TEAM role"
          });
        }

        const team = await get(
          `SELECT id
           FROM teams
           WHERE id = ?
             AND active = 1`,
          [teamId]
        );

        if (!team) {
          return res.status(400).json({
            message: "Selected team does not exist"
          });
        }

        finalTeamId = Number(teamId);
      }

      await run(
        `UPDATE users
         SET
           name = ?,
           email = ?,
           role = ?,
           team_id = ?,
           active = ?
         WHERE id = ?`,
        [
          name.trim(),
          email.trim().toLowerCase(),
          role,
          finalTeamId,
          Number(active) === 1 ? 1 : 0,
          req.params.id
        ]
      );

      await audit(
        req.user.id,
        "UPDATE_USER",
        "USER",
        Number(req.params.id),
        {
          oldName: existingUser.name,
          newName: name.trim(),
          oldEmail: existingUser.email,
          newEmail: email.trim().toLowerCase(),
          oldRole: existingUser.role,
          newRole: role,
          oldTeamId: existingUser.team_id,
          newTeamId: finalTeamId,
          active: Number(active) === 1
        }
      );

      return res.json({
        message: "User updated successfully"
      });
    } catch (error) {
      console.error("Update user error:", error);

      return res.status(500).json({
        message: "Unable to update user"
      });
    }
  }
);



app.patch(
  "/api/admin/users/:id/password",
  authenticate,
  authorize("SUPER_ADMIN"),
  async (req, res) => {
    try {
      const { password } = req.body;

      if (!password || password.length < 8) {
        return res.status(400).json({
          message: "Password must contain at least 8 characters"
        });
      }

      const user = await get(
        "SELECT id, email FROM users WHERE id = ?",
        [req.params.id]
      );

      if (!user) {
        return res.status(404).json({
          message: "User not found"
        });
      }

      const passwordHash = await bcrypt.hash(
        password,
        12
      );

      await run(
        `UPDATE users
         SET password_hash = ?
         WHERE id = ?`,
        [
          passwordHash,
          req.params.id
        ]
      );

      await audit(
        req.user.id,
        "RESET_PASSWORD",
        "USER",
        Number(req.params.id),
        {
          email: user.email
        }
      );

      return res.json({
        message: "Password reset successfully"
      });
    } catch (error) {
      console.error("Reset password error:", error);

      return res.status(500).json({
        message: "Unable to reset password"
      });
    }
  }
);



app.delete(
  "/api/admin/users/:id",
  authenticate,
  authorize("SUPER_ADMIN"),
  async (req, res) => {
    try {
      if (
        Number(req.params.id) === Number(req.user.id)
      ) {
        return res.status(400).json({
          message: "You cannot delete your own account"
        });
      }

      const user = await get(
        "SELECT id, name, email, role FROM users WHERE id = ?",
        [req.params.id]
      );

      if (!user) {
        return res.status(404).json({
          message: "User not found"
        });
      }

      await run(
        `UPDATE users
         SET active = 0
         WHERE id = ?`,
        [req.params.id]
      );

      await audit(
        req.user.id,
        "DEACTIVATE_USER",
        "USER",
        user.id,
        {
          name: user.name,
          email: user.email,
          role: user.role
        }
      );

      return res.json({
        message: "User deactivated successfully"
      });
    } catch (error) {
      console.error("Deactivate user error:", error);

      return res.status(500).json({
        message: "Unable to deactivate user"
      });
    }
  }
);



app.post(
  "/api/tickets/:id/attachments",
  authenticate,
  upload.array("files", 5),
  async (req, res) => {
    try {
      const ticket = await get(
        "SELECT * FROM tickets WHERE id = ?",
        [req.params.id]
      );

      if (!ticket) {
        return res.status(404).json({
          message: "Ticket not found"
        });
      }

      const hasAccess =
        req.user.role === "ADMIN" ||
        req.user.role === "SUPER_ADMIN" ||
        (
          req.user.role === "USER" &&
          Number(ticket.raised_by) === Number(req.user.id)
        ) ||
        (
          req.user.role === "TEAM" &&
          Number(ticket.assigned_team_id) ===
            Number(req.user.teamId)
        );

      if (!hasAccess) {
        return res.status(403).json({
          message: "Access denied"
        });
      }

      if (!req.files?.length) {
        return res.status(400).json({
          message: "Please select at least one file"
        });
      }

      const uploadedFiles = [];

      for (const file of req.files) {
  const result = await run(
    `INSERT INTO ticket_attachments (
      ticket_id,
      uploaded_by,
      original_name,
      stored_name,
      mime_type,
      size_bytes
    ) VALUES (?, ?, ?, ?, ?, ?)`,
    [
      ticket.id,
      req.user.id,
      file.originalname,
      file.filename,
      file.mimetype,
      file.size
    ]
  );

  uploadedFiles.push({
    id: result.id,
    originalName: file.originalname,
    sizeBytes: file.size
  });

  await recordTicketActivity(
    ticket.id,
    req.user.id,
    "ATTACHMENT_ADDED",
    {
      attachmentId: result.id,
      fileName: file.originalname,
      mimeType: file.mimetype,
      sizeBytes: file.size
    }
  );
}


      



      await audit(
        req.user.id,
        "ADD_ATTACHMENTS",
        "TICKET",
        ticket.id,
        {
          files: uploadedFiles
        }
      );

      return res.status(201).json({
        message: "Attachments uploaded successfully",
        attachments: uploadedFiles
      });
    } catch (error) {
      console.error("Attachment upload error:", error);

      return res.status(500).json({
        message:
          error.message ||
          "Unable to upload attachments"
      });
    }
  }
);


app.get(
  "/api/reports",
  authenticate,
  authorize("ADMIN", "SUPER_ADMIN"),
  async (req, res) => {
    try {
      const status = await all(
        `SELECT
          status,
          COUNT(*) AS count
        FROM tickets
        GROUP BY status
        ORDER BY count DESC`
      );

      const priority = await all(
        `SELECT
          priority,
          COUNT(*) AS count
        FROM tickets
        GROUP BY priority
        ORDER BY count DESC`
      );

      const teams = await all(
        `SELECT
          COALESCE(t.name, 'Unassigned') AS team,
          COUNT(*) AS count
        FROM tickets tk
        LEFT JOIN teams t
          ON t.id = tk.assigned_team_id
        GROUP BY
          tk.assigned_team_id,
          t.name
        ORDER BY count DESC`
      );

      const categories = await all(
        `SELECT
          category,
          COUNT(*) AS count
        FROM tickets
        GROUP BY category
        ORDER BY count DESC`
      );

      const daily = await all(
        `SELECT
          date(created_at) AS day,
          COUNT(*) AS count
        FROM tickets
        WHERE created_at >=
          datetime('now', '-30 days')
        GROUP BY date(created_at)
        ORDER BY day ASC`
      );

      return res.json({
        status,
        priority,
        teams,
        categories,
        daily
      });
    } catch (error) {
      console.error(
        "Reports error:",
        error
      );

      return res.status(500).json({
        message: "Unable to load reports"
      });
    }
  }
);



app.get(
  "/api/notifications",
  authenticate,
  async (req, res) => {
    try {
      const conditions = [];
      const parameters = [];

      conditions.push("n.user_id = ?");
      parameters.push(req.user.id);

      if (req.user.teamId) {
        conditions.push("n.team_id = ?");
        parameters.push(req.user.teamId);
      }

      const notifications = await all(
        `SELECT
          n.*,
          tk.ticket_no
        FROM notifications n
        LEFT JOIN tickets tk
          ON tk.id = n.ticket_id
        WHERE (
          ${conditions.join(" OR ")}
        )
        ORDER BY n.created_at DESC
        LIMIT 100`,
        parameters
      );

      const unreadResult = await get(
        `SELECT COUNT(*) AS count
         FROM notifications n
         WHERE (
           ${conditions.join(" OR ")}
         )
           AND n.is_read = 0`,
        parameters
      );

      return res.json({
        unread:
          Number(unreadResult?.count) || 0,
        notifications
      });
    } catch (error) {
      console.error(
        "Load notifications error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to load notifications"
      });
    }
  }
);


app.patch(
  "/api/notifications/read-all",
  authenticate,
  async (req, res) => {
    try {
      if (req.user.teamId) {
        await run(
          `UPDATE notifications
           SET is_read = 1
           WHERE user_id = ?
              OR team_id = ?`,
          [
            req.user.id,
            req.user.teamId
          ]
        );
      } else {
        await run(
          `UPDATE notifications
           SET is_read = 1
           WHERE user_id = ?`,
          [req.user.id]
        );
      }

      return res.json({
        message:
          "All notifications marked as read"
      });
    } catch (error) {
      console.error(
        "Read-all notifications error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to update notifications"
      });
    }
  }
);



app.patch(
  "/api/notifications/:id/read",
  authenticate,
  async (req, res) => {
    try {
      const notification = await get(
        `SELECT *
         FROM notifications
         WHERE id = ?`,
        [req.params.id]
      );

      if (!notification) {
        return res.status(404).json({
          message: "Notification not found"
        });
      }

      const allowed =
        Number(notification.user_id) ===
          Number(req.user.id) ||
        (
          req.user.teamId &&
          Number(notification.team_id) ===
            Number(req.user.teamId)
        );

      if (!allowed) {
        return res.status(403).json({
          message: "Access denied"
        });
      }

      await run(
        `UPDATE notifications
         SET is_read = 1
         WHERE id = ?`,
        [notification.id]
      );

      return res.json({
        message:
          "Notification marked as read"
      });
    } catch (error) {
      console.error(
        "Read notification error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to update notification"
      });
    }
  }
);




app.get(
  "/api/reports/sla",
  authenticate,
  authorize(
    "ADMIN",
    "SUPER_ADMIN"
  ),
  async (req, res) => {
    try {
      const totals = await get(
        `SELECT
          COUNT(*) AS total,

          SUM(
            CASE
              WHEN response_sla_breached = 1
              THEN 1 ELSE 0
            END
          ) AS response_breached,

          SUM(
            CASE
              WHEN resolution_sla_breached = 1
              THEN 1 ELSE 0
            END
          ) AS resolution_breached,

          SUM(
            CASE
              WHEN first_response_at IS NOT NULL
                AND response_sla_breached = 0
              THEN 1 ELSE 0
            END
          ) AS response_met,

          SUM(
            CASE
              WHEN resolved_at IS NOT NULL
                AND resolution_sla_breached = 0
              THEN 1 ELSE 0
            END
          ) AS resolution_met
        FROM tickets`
      );

      const teamPerformance = await all(
        `SELECT
          COALESCE(tm.name, 'Unassigned')
            AS team,

          COUNT(*) AS total,

          ROUND(
            AVG(
              CASE
                WHEN tk.first_response_at
                  IS NOT NULL
                THEN (
                  julianday(
                    tk.first_response_at
                  ) -
                  julianday(
                    tk.created_at
                  )
                ) * 24 * 60
              END
            ),
            2
          ) AS average_response_minutes,

          ROUND(
            AVG(
              CASE
                WHEN tk.resolved_at
                  IS NOT NULL
                THEN (
                  julianday(
                    tk.resolved_at
                  ) -
                  julianday(
                    tk.created_at
                  )
                ) * 24 * 60
              END
            ),
            2
          ) AS average_resolution_minutes,

          SUM(
            tk.response_sla_breached
          ) AS response_breaches,

          SUM(
            tk.resolution_sla_breached
          ) AS resolution_breaches

        FROM tickets tk
        LEFT JOIN teams tm
          ON tm.id =
            tk.assigned_team_id

        GROUP BY
          tk.assigned_team_id,
          tm.name

        ORDER BY total DESC`
      );

      const total =
        Number(totals.total) || 0;

      const responseMet =
        Number(totals.response_met) || 0;

      const responseBreached =
        Number(
          totals.response_breached
        ) || 0;

      const completedResponseCount =
        responseMet +
        responseBreached;

      const responseMetPercentage =
        completedResponseCount > 0
          ? Number(
              (
                responseMet /
                completedResponseCount *
                100
              ).toFixed(2)
            )
          : 0;

      return res.json({
        total,
        responseMet,
        responseBreached,
        resolutionMet:
          Number(
            totals.resolution_met
          ) || 0,
        resolutionBreached:
          Number(
            totals.resolution_breached
          ) || 0,
        responseMetPercentage,
        teamPerformance
      });
    } catch (error) {
      console.error(
        "SLA report error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to load SLA report"
      });
    }
  }
);



/*
|--------------------------------------------------------------------------
| 404 Handler
|--------------------------------------------------------------------------
*/

app.use((req, res) => {
  return res.status(404).json({
    message: "API route not found"
  });
});

/*
|--------------------------------------------------------------------------
| Error Handler
|--------------------------------------------------------------------------
*/

app.use((error, req, res, next) => {
  console.error(
    "Unhandled error:",
    error
  );

  return res.status(500).json({
    message: "Internal server error"
  });
});

/*
|--------------------------------------------------------------------------
| Start Server
|--------------------------------------------------------------------------
*/

await init();


/*
 * Check immediately when the server starts.
 * This catches tickets that became overdue
 * while the server was offline.
 */
await checkTicketEscalations();

const escalationInterval = setInterval(
  checkTicketEscalations,
  ESCALATION_CHECK_INTERVAL_MS
);

await checkSlaBreaches();

const slaInterval = setInterval(
  checkSlaBreaches,
  SLA_CHECK_INTERVAL_MS
);

slaInterval.unref();

/*
 * Prevent the interval itself from unnecessarily
 * keeping the process alive during shutdown.
 */
escalationInterval.unref();

const PORT =
  Number(process.env.PORT) || 5050;

verifyEmailService()
  .then(() => {
    console.log(
      "✅ SMTP Connected Successfully"
    );
  })
  .catch((err) => {
    console.error(
      "❌ SMTP Failed:",
      err.message
    );
  });


app.listen(PORT, () => {
  console.log(
    `API: http://localhost:${PORT}`
  );

  console.log(
    `Concerned-team response deadline: ${RESPONSE_TIME_MINUTES} minutes`
  );

  console.log(
    "Ticket escalation checker runs every 60 seconds"
  );
});