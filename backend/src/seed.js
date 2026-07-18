import "dotenv/config";import bcrypt from "bcryptjs";import {init,run,get} from "./db.js";
await init();for(const n of ["IT Support","Application","Network","Information Security"])await run("INSERT OR IGNORE INTO teams(name) VALUES(?)",[n]);
const t=await get("SELECT id FROM teams WHERE name='IT Support'");
for(const u of [
  ["Super Administrator","superadmin@dcbbank.local","Super@123","SUPER_ADMIN",null],
  ["DCB Administrator","admin@dcbbank.local","Admin@123","ADMIN",null],
  ["Demo User","user@dcbbank.local","User@123","USER",null],
  ["IT Support Team","itteam@dcbbank.local","Team@123","TEAM",t.id]
]){if(!await get("SELECT id FROM users WHERE email=?",[u[1]]))await run("INSERT INTO users(name,email,password_hash,role,team_id) VALUES(?,?,?,?,?)",[u[0],u[1],await bcrypt.hash(u[2],12),u[3],u[4]])}
console.log("Seed complete");process.exit();
