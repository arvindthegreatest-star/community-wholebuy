import { neon } from "@neondatabase/serverless";

let schemaInitialized = false;

export function getSql() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured.");
  }
  return neon(process.env.DATABASE_URL);
}

export async function ensureSchema(sql) {
  if (schemaInitialized) return;
  await sql`
    CREATE TABLE IF NOT EXISTS submissions (
      id SERIAL PRIMARY KEY,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      location TEXT NOT NULL,
      family_size INTEGER NOT NULL DEFAULT 4,
      current_grocer TEXT DEFAULT '',
      avg_monthly_expense DOUBLE PRECISION DEFAULT 0,
      notes TEXT DEFAULT '',
      submitted_at TEXT NOT NULL
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS submission_items (
      id SERIAL PRIMARY KEY,
      submission_id INTEGER NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      category TEXT DEFAULT '',
      qty_kg DOUBLE PRECISION NOT NULL
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS app_state (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS invited_phones (
      id SERIAL PRIMARY KEY,
      phone TEXT NOT NULL,
      phone_norm TEXT UNIQUE NOT NULL,
      name TEXT DEFAULT '',
      location TEXT DEFAULT '',
      note TEXT DEFAULT '',
      invited_at TEXT NOT NULL
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS applications (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      phone_norm TEXT UNIQUE NOT NULL,
      address TEXT DEFAULT '',
      location TEXT NOT NULL,
      family_size INTEGER NOT NULL DEFAULT 4,
      status TEXT NOT NULL DEFAULT 'pending',
      notes TEXT DEFAULT '',
      applied_at TEXT NOT NULL,
      reviewed_at TEXT DEFAULT ''
    )
  `;
  schemaInitialized = true;
}
