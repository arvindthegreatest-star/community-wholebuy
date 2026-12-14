import { ensureSchema, getSql } from "../_db.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const sql = getSql();
    await ensureSchema(sql);
    await sql`TRUNCATE TABLE submissions RESTART IDENTITY CASCADE`;
    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
