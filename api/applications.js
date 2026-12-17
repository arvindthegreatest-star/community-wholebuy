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
      const rows = await sql`
        SELECT id, name, phone, phone_norm, address, location, family_size, status, notes, applied_at, reviewed_at
        FROM applications
        ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'waitlisted' THEN 1 WHEN 'approved' THEN 2 ELSE 3 END, id DESC
      `;
      const applications = rows.map((r) => ({
        ...r,
        appCode: `APP-${String(r.id).padStart(4, "0")}`,
      }));
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({ applications });
    }

    if (req.method === "POST") {
      const data = parseBody(req);
      const name = String(data.name || "").trim();
      const phone = String(data.phone || "").trim();
      const norm = normalizePhone(phone);
      const address = String(data.address || "").trim();
      const location = String(data.location || "").trim();
      const familySize = parseInt(data.familySize || 4, 10) || 4;
      const notes = String(data.notes || "").trim();

      if (!name || norm.length < 7 || !location) {
        return res.status(400).json({ error: "Name, valid phone number, and neighborhood/location are required to apply." });
      }

      const inv = await sql`SELECT id FROM invited_phones WHERE phone_norm = ${norm} LIMIT 1`;
      if (inv.length > 0) {
        return res.status(200).json({ ok: true, alreadyInvited: true });
      }

      const nowIso = new Date().toISOString();
      const rows = await sql`
        INSERT INTO applications (name, phone, phone_norm, address, location, family_size, status, notes, applied_at)
        VALUES (${name}, ${phone}, ${norm}, ${address}, ${location}, ${familySize}, 'pending', ${notes}, ${nowIso})
        ON CONFLICT (phone_norm) DO UPDATE
        SET name = EXCLUDED.name,
            phone = EXCLUDED.phone,
            address = EXCLUDED.address,
            location = EXCLUDED.location,
            family_size = EXCLUDED.family_size,
            notes = EXCLUDED.notes,
            applied_at = EXCLUDED.applied_at,
            status = CASE WHEN applications.status = 'rejected' THEN 'pending' ELSE applications.status END
        RETURNING id, status
      `;
      const appId = rows[0].id;
      return res.status(201).json({
        ok: true,
        alreadyInvited: false,
        applicationId: appId,
        appCode: `APP-${String(appId).padStart(4, "0")}`,
        status: rows[0].status,
      });
    }

    if (req.method === "PATCH") {
      const data = parseBody(req);
      const id = Number(data.id);
      const action = String(data.action || "").toLowerCase();
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Valid application ID required." });
      }

      const rows = await sql`SELECT * FROM applications WHERE id = ${id} LIMIT 1`;
      if (rows.length === 0) {
        return res.status(404).json({ error: "Application not found." });
      }
      const app = rows[0];
      const nowIso = new Date().toISOString();

      let nextStatus = "pending";
      if (action === "approve") nextStatus = "approved";
      else if (action === "waitlist") nextStatus = "waitlisted";
      else if (action === "reject") nextStatus = "rejected";
      else return res.status(400).json({ error: "Invalid action. Use approve, waitlist, or reject." });

      await sql`
        UPDATE applications
        SET status = ${nextStatus}, reviewed_at = ${nowIso}
        WHERE id = ${id}
      `;

      if (nextStatus === "approved") {
        await sql`
          INSERT INTO invited_phones (phone, phone_norm, name, location, note, invited_at)
          VALUES (${app.phone}, ${app.phone_norm}, ${app.name}, ${app.location}, 'Approved from application', ${nowIso})
          ON CONFLICT (phone_norm) DO UPDATE
          SET phone = EXCLUDED.phone,
              name = CASE WHEN EXCLUDED.name <> '' THEN EXCLUDED.name ELSE invited_phones.name END,
              location = CASE WHEN EXCLUDED.location <> '' THEN EXCLUDED.location ELSE invited_phones.location END
        `;
      }

      return res.status(200).json({ ok: true, id, status: nextStatus });
    }

    if (req.method === "DELETE") {
      const id = Number(req.query?.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Valid application ID required." });
      }
      await sql`DELETE FROM applications WHERE id = ${id}`;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
