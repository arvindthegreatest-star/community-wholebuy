# VGro — Community Wholebuy Groceries

A static, zero-dependency website for a neighborhood wholebuy service that supplies kitchen essentials to families on the network at direct mill prices plus a flat, transparent `₹10/kg` handling charge.

## Folder Structure

- `index.html` — Main landing page, mill catalog, cost ledger, drop hubs, family join form, and slide-over basket drawer.
- `css/styles.css` — Responsive editorial styling and layout.
- `js/data.js` — Mill-gate product catalog, handling fee constant (`₹10/kg`), and neighborhood drop hub schedules.
- `js/app.js` — Interactive filtering, search, sorting, family savings estimator, basket state (`localStorage`), and reservation confirmation.

## Running Locally

Open `index.html` directly in any browser, or serve locally with Python:

```powershell
python -m http.server 9001
```
