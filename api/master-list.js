import { ensureSchema, getSql } from "./_db.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const sql = getSql();
    await ensureSchema(sql);

    const masterRows = await sql`
      SELECT
        product_id,
        MAX(product_name) AS product_name,
        MAX(category) AS category,
        COUNT(DISTINCT submission_id)::int AS family_count,
        ROUND(SUM(qty_kg)::numeric, 3)::float8 AS total_qty_kg,
        ROUND(AVG(qty_kg)::numeric, 3)::float8 AS avg_qty_kg
      FROM submission_items
      GROUP BY product_id
      ORDER BY total_qty_kg DESC, product_name ASC
    `;

    const subsRows = await sql`
      SELECT
        s.id,
        s.customer_name,
        s.phone,
        s.address,
        s.location,
        s.family_size,
        s.current_grocer,
        s.avg_monthly_expense,
        s.notes,
        s.submitted_at,
        COALESCE(ROUND(SUM(i.qty_kg)::numeric, 3)::float8, 0) AS total_qty_kg,
        COUNT(i.id)::int AS item_count
      FROM submissions s
      LEFT JOIN submission_items i ON i.submission_id = s.id
      GROUP BY s.id
      ORDER BY s.id ASC
    `;

    const submissionsWithFormId = subsRows.map((s) => ({
      ...s,
      form_id: `VGRO-${String(s.id).padStart(4, "0")}`,
    }));

    const subItemsRows = await sql`
      SELECT submission_id, product_id, product_name, category, qty_kg
      FROM submission_items
      ORDER BY id ASC
    `;

    const totalWeight = Math.round(masterRows.reduce((acc, r) => acc + Number(r.total_qty_kg || 0), 0) * 1000) / 1000;
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({
      totalSubmissions: submissionsWithFormId.length,
      totalWeightKg: totalWeight,
      masterItems: masterRows,
      submissions: submissionsWithFormId,
      submissionItems: subItemsRows,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
