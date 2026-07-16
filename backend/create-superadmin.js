import "dotenv/config";
import bcrypt from "bcryptjs";
import { init, get, run } from "./src/db.js";

await init();

const email = "superadmin@dcbbank.local";
const password = "SuperAdmin@123";

const existingUser = await get(
  "SELECT id FROM users WHERE lower(email) = lower(?)",
  [email]
);

if (existingUser) {
  console.log("Super Admin already exists");
  process.exit(0);
}

const passwordHash = await bcrypt.hash(password, 12);

const result = await run(
  `INSERT INTO users (
    name,
    email,
    password_hash,
    role,
    team_id,
    active
  ) VALUES (?, ?, ?, ?, ?, ?)`,
  [
    "DCB Super Administrator",
    email,
    passwordHash,
    "SUPER_ADMIN",
    null,
    1
  ]
);

console.log("Super Admin created successfully");
console.log("User ID:", result.id);
console.log("Email:", email);
