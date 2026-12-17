import { ensureSchema, getSql } from "./_db.js";

function parseBody(req) {
  if (!req.body) return {};
  return typeof req.body === "string" ? JSON.parse(req.body) : req.body;
}

function normalizePhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export default async function handler(req, res) {
  try {
    const sql = getSql();
    await ensureSchema(sql);

    if (req.method === "GET") {
      const rawPhone = req.query?.phone;
      if (rawPhone !== undefined) {
        const norm = normalizePhone(rawPhone);
        if (norm.length < 7) {
          return res.status(400).json({ error: "Valid phone number required." });
        }
        const invRows = await sql`
          SELECT id, phone, name, location, note, invited_at
          FROM invited_phones
          WHERE phone_norm = ${norm}
          LIMIT 1
        `;
        const appRows = await sql`
          SELECT id, status, location, applied_at
          FROM applications
          WHERE phone_norm = ${norm}
          LIMIT 1
        `;
        res.setHeader("Cache-Control", "no-store");
        return res.status(200).json({
          invited: invRows.length > 0,
          invite: invRows[0] || null,
          application: appRows[0]
            ? { ...appRows[0], appCode: `APP-${String(appRows[0].id).padStart(4, "0")}` }
            : null,
        });
      }

      const invites = await sql`
        SELECT id, phone, phone_norm, name, location, note, invited_at
        FROM invited_phones
        ORDER BY id DESC
      `;
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({ invites });
    }

    if (req.method === "POST") {
      const data = parseBody(req);
      const phone = String(data.phone || "").trim();
      const norm = normalizePhone(phone);
      const name = String(data.name || "").trim();
      const location = String(data.location || "").trim();
      const note = String(data.note || "").trim();

      if (norm.length < 7) {
        return res.status(400).json({ error: "Please enter a valid phone number (at least 7 digits)." });
      }

      const nowIso = new Date().toISOString();
      const rows = await sql`
        INSERT INTO invited_phones (phone, phone_norm, name, location, note, invited_at)
        VALUES (${phone}, ${norm}, ${name}, ${location}, ${note}, ${nowIso})
        ON CONFLICT (phone_norm) DO UPDATE
        SET phone = EXCLUDED.phone,
            name = CASE WHEN EXCLUDED.name <> '' THEN EXCLUDED.name ELSE invited_phones.name END,
            location = CASE WHEN EXCLUDED.location <> '' THEN EXCLUDED.location ELSE invited_phones.location END,
            note = CASE WHEN EXCLUDED.note <> '' THEN EXCLUDED.note ELSE invited_phones.note END
        RETURNING id, phone, name, location, note, invited_at
      `;

      await sql`
        UPDATE applications
        SET status = 'approved', reviewed_at = ${nowIso}
        WHERE phone_norm = ${norm} AND status <> 'approved'
      `;

      return res.status(201).json({ ok: true, invite: rows[0] });
    }

    if (req.method === "DELETE") {
      const id = Number(req.query?.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Valid invite ID required." });
      }
      await sql`DELETE FROM invited_phones WHERE id = ${id}`;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
