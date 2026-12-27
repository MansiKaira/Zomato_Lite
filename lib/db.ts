import { neon } from "@neondatabase/serverless";

// One shared connection function for every endpoint that needs the database.
// process.env.DATABASE_URL is loaded by Next.js from .env.local (or Vercel settings).
export const sql = neon(process.env.DATABASE_URL!);
