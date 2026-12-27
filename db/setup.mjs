import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

// Read DATABASE_URL from .env.local (Next.js does this automatically,
// but this standalone setup script has to do it itself).
const envFile = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
for (const line of envFile.split(/\r?\n/)) {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
  if (match && !process.env[match[1]]) {
    process.env[match[1]] = match[2].trim();
  }
}

const sql = neon(process.env.DATABASE_URL);
const schema = readFileSync(new URL("./schema.sql", import.meta.url), "utf8");

for (const statement of schema.split(";").map((s) => s.trim()).filter(Boolean)) {
  await sql.query(statement);
}

await sql`
  INSERT INTO restaurants (id, name, cuisine, area)
  VALUES (1, 'Ludhiana Burrito', 'Indian', 'Sector 32')
  ON CONFLICT (id) DO NOTHING
`;

const existing = await sql`SELECT COUNT(*)::int AS count FROM reviews`;
if (existing[0].count === 0) {
  await sql`
    INSERT INTO reviews (restaurant_id, rating, comment, created_at)
    VALUES
      (1, 5, 'Paneer burrito is unreal', NOW() - INTERVAL '8 days'),
      (1, 4, 'Good, but slow service',  NOW() - INTERVAL '6 days'),
      (1, 4, 'Solid. Would repeat.',    NOW() - INTERVAL '2 days')
  `;
}

console.log("restaurants:");
console.table(await sql`SELECT id, name, cuisine, area FROM restaurants ORDER BY id`);
console.log("reviews:");
console.table(
  await sql`SELECT id, restaurant_id, rating, comment, created_at FROM reviews ORDER BY id`
);
