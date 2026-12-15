import "dotenv/config";
import grievanceRoutes from "./routes/grievance.routes.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import userRoutes from "./routes/user.routes.js";
import { authenticate } from "./auth.js";
import path from "path";
import fs from "fs";
import upload from "./upload.js";
import authRoutes from "./routes/auth.routes.js";
import teamRoutes from "./routes/team.routes.js";
import ticketRoutes from "./routes/ticket.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import reportRoutes from "./routes/report.routes.js";
import { startEscalationJob } from "./jobs/escalation.job.js";
import { startSlaJob } from "./jobs/sla.job.js";
import departmentRoutes from "./routes/department.routes.js";
import roleRoutes from "./routes/role.routes.js";
import permissionRoutes from "./routes/permission.routes.js";
// import rolePermissionRoutes from "./routes/role-permission.routes.js";
import permissionSetRoutes from "./routes/permission-set.routes.js";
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
//const ESCALATION_CHECK_INTERVAL_MS = 60 * 1000;
//const SLA_CHECK_INTERVAL_MS = 60 * 1000;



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
app.use("/api/permission-sets", permissionSetRoutes);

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

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

/*
|--------------------------------------------------------------------------
| Team APIs
|--------------------------------------------------------------------------
*/

app.use("/api/teams", teamRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/notifications", notificationRoutes);
app.use(
    "/api/dashboard",
    dashboardRoutes
);
app.use("/api/admin", adminRoutes);
app.use("/api/reports", reportRoutes);
app.use(
  "/api/admin/departments",
  departmentRoutes
);
app.use(
  "/api/admin/roles",
  roleRoutes
);
app.use(
  "/api/admin/permissions",
  permissionRoutes
);
// app.use(
//   "/api/admin/roles",
//   rolePermissionRoutes
// );


/*
|--------------------------------------------------------------------------
| 404 Handler
|--------------------------------------------------------------------------
*/
app.use("/api/grievances", grievanceRoutes);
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

// await init();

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


app.listen(PORT, async () => {

  console.log(
    `API: http://localhost:${PORT}`
  );

  console.log(
    `Concerned-team response deadline: ${RESPONSE_TIME_MINUTES} minutes`
  );

  await startEscalationJob();

  await startSlaJob();

});