import json
import os
import sqlite3
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse


def normalize_phone(phone):
    digits = "".join(ch for ch in str(phone or "") if ch.isdigit())
    return digits[-10:] if len(digits) > 10 else digits

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "vgro_survey.db")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    with get_db() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS submissions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                customer_name TEXT NOT NULL,
                phone TEXT NOT NULL,
                address TEXT NOT NULL,
                location TEXT NOT NULL,
                family_size INTEGER NOT NULL DEFAULT 4,
                current_grocer TEXT DEFAULT '',
                avg_monthly_expense REAL DEFAULT 0,
                notes TEXT DEFAULT '',
                submitted_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS submission_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                submission_id INTEGER NOT NULL,
                product_id TEXT NOT NULL,
                product_name TEXT NOT NULL,
                category TEXT DEFAULT '',
                qty_kg REAL NOT NULL,
                FOREIGN KEY (submission_id) REFERENCES submissions(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS app_state (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            );
            """
        )
        cols = {row[1] for row in conn.execute("PRAGMA table_info(submissions)").fetchall()}
        if "current_grocer" not in cols:
            conn.execute("ALTER TABLE submissions ADD COLUMN current_grocer TEXT DEFAULT ''")
        if "avg_monthly_expense" not in cols:
            conn.execute("ALTER TABLE submissions ADD COLUMN avg_monthly_expense REAL DEFAULT 0")


class VGroHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def send_json(self, status_code, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def read_json_body(self):
        length = int(self.headers.get("Content-Length", 0))
        raw = self.rfile.read(length) if length > 0 else b"{}"
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/catalog":
            with get_db() as conn:
                row = conn.execute("SELECT value FROM app_state WHERE key = 'catalog'").fetchone()
                s_row = conn.execute("SELECT value FROM app_state WHERE key = 'settings'").fetchone()
            return self.send_json(
                200,
                {
                    "products": json.loads(row["value"]) if row else None,
                    "settings": json.loads(s_row["value"]) if s_row else None,
                },
            )

        if parsed.path == "/api/master-list":
            with get_db() as conn:
                master_rows = conn.execute(
                    """
                    SELECT
                        product_id,
                        MAX(product_name) AS product_name,
                        MAX(category) AS category,
                        COUNT(DISTINCT submission_id) AS family_count,
                        ROUND(SUM(qty_kg), 3) AS total_qty_kg,
                        ROUND(AVG(qty_kg), 3) AS avg_qty_kg
                    FROM submission_items
                    GROUP BY product_id
                    ORDER BY total_qty_kg DESC, product_name ASC
                    """
                ).fetchall()

                subs_rows = conn.execute(
                    """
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
                        COALESCE(ROUND(SUM(i.qty_kg), 3), 0) AS total_qty_kg,
                        COUNT(i.id) AS item_count
                    FROM submissions s
                    LEFT JOIN submission_items i ON i.submission_id = s.id
                    GROUP BY s.id
                    ORDER BY s.id ASC
                    """
                ).fetchall()

                sub_items_rows = conn.execute(
                    "SELECT submission_id, product_id, product_name, category, qty_kg FROM submission_items ORDER BY id ASC"
                ).fetchall()

            master_items = [dict(r) for r in master_rows]
            submissions = [{**dict(r), "form_id": f"VGRO-{int(r['id']):04d}"} for r in subs_rows]
            submission_items = [dict(r) for r in sub_items_rows]
            total_weight = round(sum(item["total_qty_kg"] for item in master_items), 3)

            return self.send_json(
                200,
                {
                    "totalSubmissions": len(submissions),
                    "totalWeightKg": total_weight,
                    "masterItems": master_items,
                    "submissions": submissions,
                    "submissionItems": submission_items,
                },
            )

        if parsed.path == "/api/submissions":
            qs = parse_qs(parsed.query)
            norm = normalize_phone((qs.get("phone") or [""])[0])
            if len(norm) < 7:
                return self.send_json(400, {"error": "Valid phone number required."})
            with get_db() as conn:
                subs = conn.execute(
                    "SELECT id, customer_name, phone, address, location, family_size, current_grocer, avg_monthly_expense, notes, submitted_at FROM submissions ORDER BY id ASC"
                ).fetchall()
                match = next((s for s in subs if normalize_phone(s["phone"]) == norm), None)
                if not match:
                    return self.send_json(200, {"found": False})
                items = conn.execute(
                    "SELECT product_id, product_name, category, qty_kg FROM submission_items WHERE submission_id = ? ORDER BY id ASC",
                    (match["id"],),
                ).fetchall()
            return self.send_json(
                200,
                {
                    "found": True,
                    "submission": {
                        "id": match["id"],
                        "formId": f"VGRO-{int(match['id']):04d}",
                        "name": match["customer_name"],
                        "phone": match["phone"],
                        "address": match["address"],
                        "location": match["location"],
                        "familySize": match["family_size"],
                        "currentGrocer": match["current_grocer"] or "",
                        "avgMonthlyExpense": float(match["avg_monthly_expense"] or 0),
                        "notes": match["notes"] or "",
                        "submittedAt": match["submitted_at"],
                        "items": [
                            {
                                "id": it["product_id"],
                                "name": it["product_name"],
                                "category": it["category"],
                                "qtyKg": float(it["qty_kg"] or 0),
                            }
                            for it in items
                        ],
                    },
                },
            )

        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)

        if parsed.path == "/api/submissions":
            try:
                data = self.read_json_body()
            except Exception:
                return self.send_json(400, {"error": "Invalid JSON body"})

            name = str(data.get("name", "")).strip()
            phone = str(data.get("phone", "")).strip()
            address = str(data.get("address", "")).strip()
            location = str(data.get("location", "")).strip()
            family_size = int(data.get("familySize", 4) or 4)
            current_grocer = str(data.get("currentGrocer", "")).strip()
            avg_monthly_expense = float(data.get("avgMonthlyExpense", 0) or 0)
            notes = str(data.get("notes", "")).strip()
            items = data.get("items", [])

            if not name or not phone or not address or not location:
                return self.send_json(400, {"error": "Name, phone, address, and location are required."})

            valid_items = [
                it for it in items if float(it.get("qtyKg", 0) or 0) > 0
            ]
            if not valid_items:
                return self.send_json(400, {"error": "Please enter quantity for at least one product."})

            now_iso = datetime.now(timezone.utc).isoformat()
            norm = normalize_phone(phone)
            updated = False
            with get_db() as conn:
                existing_subs = conn.execute("SELECT id, phone FROM submissions ORDER BY id ASC").fetchall()
                match = next((s for s in existing_subs if len(norm) >= 7 and normalize_phone(s["phone"]) == norm), None)
                if match:
                    sub_id = match["id"]
                    updated = True
                    conn.execute(
                        """
                        UPDATE submissions
                        SET customer_name = ?, phone = ?, address = ?, location = ?, family_size = ?,
                            current_grocer = ?, avg_monthly_expense = ?, notes = ?, submitted_at = ?
                        WHERE id = ?
                        """,
                        (name, phone, address, location, family_size, current_grocer, avg_monthly_expense, notes, now_iso, sub_id),
                    )
                    conn.execute("DELETE FROM submission_items WHERE submission_id = ?", (sub_id,))
                else:
                    cur = conn.execute(
                        """
                        INSERT INTO submissions (customer_name, phone, address, location, family_size, current_grocer, avg_monthly_expense, notes, submitted_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (name, phone, address, location, family_size, current_grocer, avg_monthly_expense, notes, now_iso),
                    )
                    sub_id = cur.lastrowid
                conn.executemany(
                    """
                    INSERT INTO submission_items (submission_id, product_id, product_name, category, qty_kg)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    [
                        (
                            sub_id,
                            str(it.get("id", "")),
                            str(it.get("name", "")),
                            str(it.get("category", "")),
                            round(float(it.get("qtyKg", 0)), 3),
                        )
                        for it in valid_items
                    ],
                )

            return self.send_json(200 if updated else 201, {"ok": True, "updated": updated, "submissionId": sub_id, "formId": f"VGRO-{sub_id:04d}"})

        if parsed.path == "/api/submissions/clear":
            with get_db() as conn:
                conn.execute("DELETE FROM submissions")
            return self.send_json(200, {"ok": True})

        return self.send_json(404, {"error": "Not found"})

    def do_PUT(self):
        parsed = urlparse(self.path)
        try:
            data = self.read_json_body()
        except Exception:
            return self.send_json(400, {"error": "Invalid JSON body"})

        if parsed.path == "/api/catalog":
            products = data.get("products")
            if not isinstance(products, list):
                return self.send_json(400, {"error": "products array required"})
            with get_db() as conn:
                conn.execute(
                    "INSERT INTO app_state (key, value) VALUES ('catalog', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                    (json.dumps(products),),
                )
            return self.send_json(200, {"ok": True, "count": len(products)})

        if parsed.path == "/api/settings":
            with get_db() as conn:
                conn.execute(
                    "INSERT INTO app_state (key, value) VALUES ('settings', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                    (json.dumps(data),),
                )
            return self.send_json(200, {"ok": True})

        return self.send_json(404, {"error": "Not found"})

    def do_DELETE(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/catalog":
            with get_db() as conn:
                conn.execute("DELETE FROM app_state WHERE key IN ('catalog', 'settings')")
            return self.send_json(200, {"ok": True})

        if parsed.path.startswith("/api/submissions/"):
            raw_id = parsed.path.split("/")[-1]
            if not raw_id.isdigit():
                return self.send_json(400, {"error": "Invalid submission ID"})
            with get_db() as conn:
                conn.execute("DELETE FROM submissions WHERE id = ?", (int(raw_id),))
            return self.send_json(200, {"ok": True})

        return self.send_json(404, {"error": "Not found"})


if __name__ == "__main__":
    init_db()
    port = int(os.environ.get("PORT", 9001))
    server = ThreadingHTTPServer(("0.0.0.0", port), VGroHandler)
    print(f"VGro server with SQLite DB running on http://localhost:{port}")
    server.serve_forever()
