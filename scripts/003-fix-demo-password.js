import bcrypt from "bcryptjs";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);
const hash = bcrypt.hashSync("demo123", 12);

await sql`UPDATE users SET password_hash = ${hash} WHERE email = 'demo@guardiao.com'`;

console.log("Demo password updated successfully");
