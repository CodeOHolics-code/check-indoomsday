import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { Client } from "pg";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "..", ".env.local") });
const migrationsDir = path.join(__dirname, "..", "supabase", "doomsday-migrations");
const clientOptions = process.env.SUPABASE_DB_URL
  ? { connectionString: process.env.SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } }
  : {
      host: process.env.SUPABASE_DB_HOST,
      port: Number(process.env.SUPABASE_DB_PORT || 5432),
      user: process.env.SUPABASE_DB_USER,
      password: process.env.SUPABASE_DB_PASSWORD,
      database: process.env.SUPABASE_DB_NAME,
      ssl: { rejectUnauthorized: false },
    };

const client = new Client(clientOptions);

async function main() {
  await client.connect();
  await client.query(`create table if not exists _doomsday_migrations (filename text primary key, applied_at timestamptz not null default now())`);
  const files = readdirSync(migrationsDir).filter((file) => file.endsWith(".sql")).sort();
  for (const file of files) {
    const { rows } = await client.query("select 1 from _doomsday_migrations where filename = $1", [file]);
    if (rows.length) {
      console.log(`skip  ${file} (already applied)`);
      continue;
    }
    console.log(`apply ${file}`);
    await client.query("begin");
    try {
      await client.query(readFileSync(path.join(migrationsDir, file), "utf8"));
      await client.query("insert into _doomsday_migrations (filename) values ($1)", [file]);
      await client.query("commit");
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  }
  console.log("Doomsday migrations applied safely.");
  await client.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
