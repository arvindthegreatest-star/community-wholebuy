import { ensureSchema, getSql } from "../_db.js";

export default async function handler(req, res) {
  if (req.method !== "DELETE") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const rawId = req.query?.id;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid submission ID" });
  }
  try {
    const sql = getSql();
    await ensureSchema(sql);
    await sql`DELETE FROM submissions WHERE id = ${id}`;
    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
