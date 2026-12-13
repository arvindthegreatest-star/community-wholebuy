import { ensureSchema, getSql } from "./_db.js";

function parseBody(req) {
  if (!req.body) return {};
  return typeof req.body === "string" ? JSON.parse(req.body) : req.body;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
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

    const sql = getSql();
    await ensureSchema(sql);

    const nowIso = new Date().toISOString();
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
    const subId = inserted[0].id;
    const formId = `VGRO-${String(subId).padStart(4, "0")}`;

    for (const it of validItems) {
      const qtyKg = Math.round(Number(it.qtyKg) * 1000) / 1000;
      await sql`
        INSERT INTO submission_items (submission_id, product_id, product_name, category, qty_kg)
        VALUES (${subId}, ${String(it.id || "")}, ${String(it.name || "")}, ${String(it.category || "")}, ${qtyKg})
      `;
    }

    return res.status(201).json({ ok: true, submissionId: subId, formId });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
