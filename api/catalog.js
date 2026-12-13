import { ensureSchema, getSql } from "./_db.js";

function parseBody(req) {
  if (!req.body) return {};
  return typeof req.body === "string" ? JSON.parse(req.body) : req.body;
}

export default async function handler(req, res) {
  try {
    const sql = getSql();
    await ensureSchema(sql);

    if (req.method === "GET") {
      const rows = await sql`SELECT key, value FROM app_state WHERE key IN ('catalog', 'settings')`;
      const map = Object.fromEntries(rows.map((r) => [r.key, JSON.parse(r.value)]));
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({
        products: map.catalog ?? null,
        settings: map.settings ?? null,
      });
    }

    if (req.method === "PUT") {
      const data = parseBody(req);
      if (!Array.isArray(data.products)) {
        return res.status(400).json({ error: "products array required" });
      }
      const val = JSON.stringify(data.products);
      await sql`
        INSERT INTO app_state (key, value) VALUES ('catalog', ${val})
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
      `;
      return res.status(200).json({ ok: true, count: data.products.length });
    }

    if (req.method === "DELETE") {
      await sql`DELETE FROM app_state WHERE key IN ('catalog', 'settings')`;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
