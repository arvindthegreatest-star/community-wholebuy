import { ensureSchema, getSql } from "./_db.js";

function parseBody(req) {
  if (!req.body) return {};
  return typeof req.body === "string" ? JSON.parse(req.body) : req.body;
}

export default async function handler(req, res) {
  if (req.method !== "PUT") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const sql = getSql();
    await ensureSchema(sql);
    const val = JSON.stringify(parseBody(req));
    await sql`
      INSERT INTO app_state (key, value) VALUES ('settings', ${val})
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
    `;
    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
