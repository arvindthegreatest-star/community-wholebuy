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
      const norm = normalizePhone(req.query?.phone || "");
      if (norm.length < 7) {
        return res.status(400).json({ error: "Valid phone number required." });
      }
      const subs = await sql`
        SELECT id, customer_name, phone, address, location, family_size, current_grocer, avg_monthly_expense, notes, submitted_at
        FROM submissions
        ORDER BY id ASC
      `;
      const match = subs.find((s) => normalizePhone(s.phone) === norm);
      if (!match) {
        res.setHeader("Cache-Control", "no-store");
        return res.status(200).json({ found: false });
      }
      const items = await sql`
        SELECT product_id, product_name, category, qty_kg
        FROM submission_items
        WHERE submission_id = ${match.id}
        ORDER BY id ASC
      `;
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({
        found: true,
        submission: {
          id: match.id,
          formId: `VGRO-${String(match.id).padStart(4, "0")}`,
          name: match.customer_name,
          phone: match.phone,
          address: match.address,
          location: match.location,
          familySize: match.family_size,
          currentGrocer: match.current_grocer || "",
          avgMonthlyExpense: Number(match.avg_monthly_expense || 0),
          notes: match.notes || "",
          submittedAt: match.submitted_at,
          items: items.map((it) => ({
            id: it.product_id,
            name: it.product_name,
            category: it.category,
            qtyKg: Number(it.qty_kg || 0),
          })),
        },
      });
    }

    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    const data = parseBody(req);
    const name = String(data.name || "").trim();
    const phone = String(data.phone || "").trim();
    const address = String(data.address || "").trim();
    const location = String(data.location || "").trim();
    const familySize = parseInt(data.familySize || 4, 10) || 4;
    const currentGrocer = String(data.currentGrocer || "").trim();
    const avgMonthlyExpense = Number(data.avgMonthlyExpense || 0) || 0;
    const notes = String(data.notes || "").trim();
    const items = Array.isArray(data.items) ? data.items : [];

    if (!name || !phone || !address || !location) {
      return res.status(400).json({ error: "Name, phone, address, and location are required." });
    }

    const validItems = items.filter((it) => Number(it.qtyKg || 0) > 0);
    if (validItems.length === 0) {
      return res.status(400).json({ error: "Please enter quantity for at least one product." });
    }

    const norm = normalizePhone(phone);
    const existingSubs = await sql`SELECT id, phone FROM submissions ORDER BY id ASC`;
    const match = norm.length >= 7 ? existingSubs.find((s) => normalizePhone(s.phone) === norm) : null;

    const invCheck = norm.length >= 7
      ? await sql`SELECT id FROM invited_phones WHERE phone_norm = ${norm} LIMIT 1`
      : [];
    if (!match && invCheck.length === 0) {
      return res.status(403).json({
        error: "Invite-only: Your phone number is not on the invited list yet. Please apply for an invite first.",
        inviteRequired: true,
      });
    }

    const nowIso = new Date().toISOString();
    let subId;
    let updated = false;

    if (match) {
      subId = match.id;
      updated = true;
      await sql`
        UPDATE submissions
        SET customer_name = ${name},
            phone = ${phone},
            address = ${address},
            location = ${location},
            family_size = ${familySize},
            current_grocer = ${currentGrocer},
            avg_monthly_expense = ${avgMonthlyExpense},
            notes = ${notes},
            submitted_at = ${nowIso}
        WHERE id = ${subId}
      `;
      await sql`DELETE FROM submission_items WHERE submission_id = ${subId}`;
    } else {
      const inserted = await sql`
        INSERT INTO submissions (
          customer_name, phone, address, location, family_size,
          current_grocer, avg_monthly_expense, notes, submitted_at
        )
        VALUES (
          ${name}, ${phone}, ${address}, ${location}, ${familySize},
          ${currentGrocer}, ${avgMonthlyExpense}, ${notes}, ${nowIso}
        )
        RETURNING id
      `;
      subId = inserted[0].id;
    }

    const formId = `VGRO-${String(subId).padStart(4, "0")}`;

    for (const it of validItems) {
      const qtyKg = Math.round(Number(it.qtyKg) * 1000) / 1000;
      await sql`
        INSERT INTO submission_items (submission_id, product_id, product_name, category, qty_kg)
        VALUES (${subId}, ${String(it.id || "")}, ${String(it.name || "")}, ${String(it.category || "")}, ${qtyKg})
      `;
    }

    return res.status(updated ? 200 : 201).json({ ok: true, updated, submissionId: subId, formId });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
