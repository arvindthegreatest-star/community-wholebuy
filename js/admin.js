(() => {
  let products = VGroStore.getCatalog();
  let settings = VGroStore.getSettings();
  let filterCat = "all";
  let filterSurvey = "all";
  let searchQuery = "";

  const els = {
    handlingInput: document.getElementById("admin-handling-fee"),
    waPhoneInput: document.getElementById("admin-wa-phone"),
    gsheetUrlInput: document.getElementById("admin-gsheet-url"),
    saveHandlingBtn: document.getElementById("save-handling-btn"),
    addForm: document.getElementById("add-product-form"),
    newName: document.getElementById("new-name"),
    newCategory: document.getElementById("new-category"),
    newMill: document.getElementById("new-mill"),
    newMillPrice: document.getElementById("new-mill-price"),
    newRetailPrice: document.getElementById("new-retail-price"),
    searchInput: document.getElementById("admin-search"),
    categoryFilter: document.getElementById("admin-category-filter"),
    surveyFilter: document.getElementById("admin-survey-filter"),
    surveyAddAllBtn: document.getElementById("survey-add-all-btn"),
    surveyRemoveAllBtn: document.getElementById("survey-remove-all-btn"),
    countLabel: document.getElementById("admin-count-label"),
    tbody: document.getElementById("admin-tbody"),
    saveAllBtn: document.getElementById("save-all-btn"),
    statusBar: document.getElementById("admin-status-bar"),
    downloadShareableHtmlBtn: document.getElementById("download-shareable-html-btn"),
    copyGsheetScriptBtn: document.getElementById("copy-gsheet-script-btn"),
    copyGoogleFormScriptBtn: document.getElementById("copy-google-form-script-btn"),
    copyWaInviteBtn: document.getElementById("copy-wa-invite-btn"),
    downloadBlankCsvBtn: document.getElementById("download-blank-csv-btn"),
    uploadResponseInput: document.getElementById("upload-response-json"),
    exportBtn: document.getElementById("export-json-btn"),
    importInput: document.getElementById("import-json-input"),
    resetBtn: document.getElementById("reset-defaults-btn"),
    refreshMasterBtn: document.getElementById("refresh-master-btn"),
    downloadMasterCsvBtn: document.getElementById("download-master-csv-btn"),
    masterSubCount: document.getElementById("master-sub-count"),
    masterProdCount: document.getElementById("master-prod-count"),
    masterTotalKg: document.getElementById("master-total-kg"),
    masterMillCost: document.getElementById("master-mill-cost"),
    masterTbody: document.getElementById("master-tbody"),
    submissionsTbody: document.getElementById("submissions-tbody"),
    adminDbTabs: document.getElementById("admin-db-tabs"),
    tabSubsBtn: document.getElementById("admin-tab-subs-btn"),
    panelDashboard: document.getElementById("admin-panel-dashboard"),
    panelMaster: document.getElementById("admin-panel-master"),
    panelSubmissions: document.getElementById("admin-panel-submissions"),
    dashTotalSubs: document.getElementById("dash-total-subs"),
    dashTotalPeople: document.getElementById("dash-total-people"),
    dashTotalWeight: document.getElementById("dash-total-weight"),
    dashAvgWeight: document.getElementById("dash-avg-weight"),
    dashTotalMillValue: document.getElementById("dash-total-mill-value"),
    dashAvgBasketValue: document.getElementById("dash-avg-basket-value"),
    dashTotalRetailValue: document.getElementById("dash-total-retail-value"),
    dashTotalSavings: document.getElementById("dash-total-savings"),
    dashFamilySizeTbody: document.getElementById("dash-family-size-tbody"),
    dashCategoryTbody: document.getElementById("dash-category-tbody"),
    dashIngredientsTbody: document.getElementById("dash-ingredients-tbody")
  };

  let lastMasterData = { totalSubmissions: 0, totalWeightKg: 0, masterItems: [], submissions: [] };

  function showStatus(msg) {
    els.statusBar.hidden = false;
    els.statusBar.textContent = msg;
  }

  async function persistCatalog(msg) {
    VGroStore.saveCatalog(products);
    try {
      await fetch("/api/catalog", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products })
      });
    } catch {
      // localStorage fallback already saved
    }
    if (msg) showStatus(msg);
  }

  async function persistSettings(msg) {
    VGroStore.saveSettings(settings);
    try {
      await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings)
      });
    } catch {
      // localStorage fallback already saved
    }
    if (msg) showStatus(msg);
  }

  async function initFromServer() {
    try {
      const res = await fetch("/api/catalog");
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.products) && data.products.length > 0) {
        products = data.products;
        VGroStore.saveCatalog(products);
      }
      if (data.settings) {
        if (typeof data.settings.handlingFeePerKg === "number") {
          settings.handlingFeePerKg = data.settings.handlingFeePerKg;
          els.handlingInput.value = settings.handlingFeePerKg;
        }
        if (typeof data.settings.whatsappPhone === "string") {
          settings.whatsappPhone = data.settings.whatsappPhone;
          if (els.waPhoneInput) els.waPhoneInput.value = settings.whatsappPhone;
        }
        if (typeof data.settings.googleSheetWebhookUrl === "string") {
          settings.googleSheetWebhookUrl = data.settings.googleSheetWebhookUrl;
          if (els.gsheetUrlInput) els.gsheetUrlInput.value = settings.googleSheetWebhookUrl;
        }
        VGroStore.saveSettings(settings);
      }
      renderTable();
    } catch {
      // Use localStorage/default fallback
    }
  }

  function escapeAttr(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function renderTable() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = products.filter((p) => {
      const matchCat = filterCat === "all" || p.category === filterCat;
      const onSurvey = p.includeInSurvey !== false;
      const matchSurvey =
        filterSurvey === "all" ||
        (filterSurvey === "on" && onSurvey) ||
        (filterSurvey === "off" && !onSurvey);
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.millName && p.millName.toLowerCase().includes(q));
      return matchCat && matchSurvey && matchQ;
    });

    const onSurveyCount = products.filter((p) => p.includeInSurvey !== false).length;
    els.countLabel.textContent = `${filtered.length} shown · ${onSurveyCount}/${products.length} on survey`;

    els.tbody.innerHTML = filtered
      .map((p, idx) => {
        const isZero = Number(p.millPricePerKg) <= 0;
        const catOptions = Object.entries(CATEGORY_LABELS)
          .map(
            ([val, label]) =>
              `<option value="${val}" ${p.category === val ? "selected" : ""}>${label}</option>`
          )
          .join("");

        return `
          <tr data-id="${escapeAttr(p.id)}" class="${isZero ? "is-zero-price" : ""}">
            <td class="mono">${idx + 1}</td>
            <td><input type="text" data-field="name" value="${escapeAttr(p.name)}" /></td>
            <td><select data-field="category">${catOptions}</select></td>
            <td><input type="text" data-field="millName" value="${escapeAttr(p.millName || "")}" /></td>
            <td><input type="number" data-field="millPricePerKg" min="0" step="0.5" value="${p.millPricePerKg}" /></td>
            <td><input type="number" data-field="retailPricePerKg" min="0" step="0.5" value="${p.retailPricePerKg}" /></td>
            <td><input type="number" data-field="defaultQty4" min="0" step="0.025" value="${p.defaultQty4}" /></td>
            <td><input type="number" data-field="stepKg" min="0.01" step="0.025" value="${p.stepKg}" /></td>
            <td style="text-align: center;">
              <button
                type="button"
                class="btn btn-sm ${p.includeInSurvey !== false ? "btn-primary" : "btn-secondary"}"
                data-toggle-survey-id="${escapeAttr(p.id)}"
                style="min-width: 110px;"
              >
                ${p.includeInSurvey !== false ? "✓ On Survey" : "+ Add Survey"}
              </button>
            </td>
            <td>
              <button type="button" class="btn btn-danger-outline btn-sm" data-delete-id="${escapeAttr(p.id)}" title="Delete product">✕</button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function bindEvents() {
    els.handlingInput.value = settings.handlingFeePerKg;
    if (els.waPhoneInput) els.waPhoneInput.value = settings.whatsappPhone || "";
    if (els.gsheetUrlInput) els.gsheetUrlInput.value = settings.googleSheetWebhookUrl || "";

    els.saveHandlingBtn.addEventListener("click", () => {
      const fee = Math.max(0, parseFloat(els.handlingInput.value) || 0);
      const rawPhone = els.waPhoneInput ? els.waPhoneInput.value.replace(/\D/g, "") : "";
      const gsheetUrl = els.gsheetUrlInput ? els.gsheetUrlInput.value.trim() : "";
      settings.handlingFeePerKg = fee;
      settings.whatsappPhone = rawPhone;
      settings.googleSheetWebhookUrl = gsheetUrl;
      persistSettings(
        `Saved settings: ₹${fee}/kg handling${rawPhone ? `, WhatsApp +${rawPhone}` : ""}${gsheetUrl ? ", Google Sheet connected" : ""}.`
      );
    });

    els.searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderTable();
    });

    els.categoryFilter.addEventListener("change", (e) => {
      filterCat = e.target.value;
      renderTable();
    });

    if (els.surveyFilter) {
      els.surveyFilter.addEventListener("change", (e) => {
        filterSurvey = e.target.value;
        renderTable();
      });
    }

    if (els.surveyAddAllBtn) {
      els.surveyAddAllBtn.addEventListener("click", () => {
        products.forEach((p) => { p.includeInSurvey = true; });
        renderTable();
        persistCatalog(`Added all ${products.length} products to the Survey Form.`);
      });
    }

    if (els.surveyRemoveAllBtn) {
      els.surveyRemoveAllBtn.addEventListener("click", () => {
        products.forEach((p) => { p.includeInSurvey = false; });
        renderTable();
        persistCatalog("Removed all products from the Survey Form. Click '+ Add Survey' on any item to include it.");
      });
    }

    // Live in-memory edits + instant save on change
    els.tbody.addEventListener("change", (e) => {
      const tr = e.target.closest("tr[data-id]");
      if (!tr) return;
      const id = tr.dataset.id;
      const field = e.target.dataset.field;
      const product = products.find((p) => p.id === id);
      if (!product || !field) return;

      if (field === "includeInSurvey") {
        product.includeInSurvey = e.target.checked;
      } else if (field === "name" || field === "category" || field === "millName") {
        product[field] = e.target.value.trim();
      } else {
        product[field] = Math.max(0, parseFloat(e.target.value) || 0);
      }

      if (field === "millPricePerKg") {
        tr.classList.toggle("is-zero-price", product.millPricePerKg <= 0);
      }

      persistCatalog(`Updated "${product.name}" and synced to VGro.`);
    });

    els.tbody.addEventListener("click", (e) => {
      const toggleBtn = e.target.closest("button[data-toggle-survey-id]");
      if (toggleBtn) {
        const id = toggleBtn.dataset.toggleSurveyId;
        const target = products.find((p) => p.id === id);
        if (!target) return;
        target.includeInSurvey = target.includeInSurvey === false ? true : false;
        renderTable();
        persistCatalog(
          target.includeInSurvey
            ? `Added "${target.name}" to the Survey Form.`
            : `Removed "${target.name}" from the Survey Form.`
        );
        return;
      }

      const btn = e.target.closest("button[data-delete-id]");
      if (!btn) return;
      const id = btn.dataset.deleteId;
      const target = products.find((p) => p.id === id);
      products = products.filter((p) => p.id !== id);
      renderTable();
      persistCatalog(`Deleted "${target ? target.name : id}" from catalog & Survey Form.`);
    });

    els.saveAllBtn.addEventListener("click", () => {
      persistCatalog();
      persistSettings(`All ${products.length} products and ₹${settings.handlingFeePerKg}/kg handling fee saved.`);
    });

    els.addForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = els.newName.value.trim().toUpperCase();
      const millPrice = Math.max(0, parseFloat(els.newMillPrice.value) || 0);
      const retailPrice = Math.max(millPrice, parseFloat(els.newRetailPrice.value) || Math.round(millPrice * 1.45));
      if (!name) return;

      const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;
      products.unshift({
        id,
        name,
        category: els.newCategory.value,
        millName: els.newMill.value.trim() || "Community Mill Direct",
        stepKg: 0.25,
        defaultQty4: 0.5,
        millPricePerKg: millPrice,
        retailPricePerKg: retailPrice,
        includeInSurvey: true
      });

      persistCatalog(`Added "${name}" (₹${millPrice}/kg) to catalog & Survey Form.`);
      els.addForm.reset();
      els.newMill.value = "Community Mill Direct";
      renderTable();
    });

    if (els.downloadShareableHtmlBtn) {
      els.downloadShareableHtmlBtn.addEventListener("click", () => {
        const targetWa = (els.waPhoneInput ? els.waPhoneInput.value : settings.whatsappPhone || "").replace(/\D/g, "");
        const targetGsheetUrl = (els.gsheetUrlInput ? els.gsheetUrlInput.value : settings.googleSheetWebhookUrl || "").trim();
        const surveyProducts = products
          .filter((p) => p.includeInSurvey !== false)
          .map(({ id, name, category }) => ({ id, name, category }));

        const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>VGro — Community Monthly Requirement Survey</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; background: #f6f4ef; color: #1c231f; margin: 0; padding: 16px; line-height: 1.5; }
  .wrap { max-width: 780px; margin: 0 auto; }
  .card { background: #fff; border: 1px solid #e2ddd2; border-radius: 12px; padding: 20px; margin-bottom: 16px; }
  .top-accent { border-top: 6px solid #2f5d46; }
  h1 { margin: 0 0 8px; font-size: 1.5rem; }
  h2 { margin: 0 0 10px; font-size: 1.15rem; color: #2f5d46; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .wide { grid-column: 1 / -1; }
  label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 4px; }
  input[type="text"], input[type="tel"], input[type="number"], input[type="search"] { width: 100%; box-sizing: border-box; padding: 9px 10px; border: 1px solid #cfc7b8; border-radius: 8px; font-size: 0.95rem; }
  .cat-title { background: #eef3ef; padding: 8px 12px; border-radius: 8px; font-weight: 700; margin: 14px 0 8px; color: #224534; }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 4px; border-bottom: 1px solid #eee9df; }
  .qty-box { display: flex; align-items: center; gap: 6px; }
  .qty-step { width: 34px; height: 36px; padding: 0; border: 1px solid #cfc7b8; background: #f6f4ef; color: #1c231f; border-radius: 8px; font-size: 1.1rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
  .qty-step:hover { border-color: #2f5d46; color: #2f5d46; }
  .qty-box input { width: 78px; height: 36px; text-align: right; font-weight: 700; padding: 4px 8px; }
  .unit-tag { min-width: 58px; font-weight: 700; color: #2f5d46; font-size: 0.88rem; }
  .btns { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
  button { padding: 11px 16px; border-radius: 8px; border: none; font-weight: 700; cursor: pointer; font-size: 0.95rem; }
  .btn-primary { background: #2f5d46; color: #fff; }
  .btn-secondary { background: #e9e4d9; color: #1c231f; }
  .custom-box { margin-top: 16px; padding: 14px; border: 1px dashed #cfc7b8; border-radius: 10px; background: #faf8f3; }
  .custom-add-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end; }
  .btn-remove { padding: 6px 10px; font-size: 0.8rem; background: transparent; color: #6c757d; border: 1px solid #cfc7b8; border-radius: 6px; }
  @media (max-width: 600px) { .grid { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<div class="wrap">
  <div class="card top-accent">
    <h1>VGro — Monthly Grocery Requirement Survey</h1>
    <p style="margin:0 0 10px; font-weight:600; color:#1c231f;">
      Inflation biting into your finances? So it does in ours. Let's solve that problem by buying for ourselves at wholesale quantities and distributing it amongst ourselves!
    </p>
    <p style="margin:0 0 10px; color:#4e5952;">Use <strong>− / +</strong> (50 g steps) or type your <strong>Monthly Required Quantity (kg)</strong> from <code>0.05</code> (50 g) to any kg quantity. Leave unused items at <code>0</code>.</p>
    <div style="background:#eef3ef; border-radius:8px; padding:12px 14px; font-size:0.88rem; color:#224534;">
      <strong>How Community Wholebuy Works:</strong> Families in our neighborhood pool their monthly kitchen needs to buy directly from grain, dal, oil, and spice mills at <strong>wholesale mill-gate prices</strong> (zero retail markup). This survey helps us estimate our community's total bulk quantity—no commitment required today.
    </div>
  </div>
  <div class="card">
    <h2>1. Family Details</h2>
    <div class="grid">
      <div><label>Customer / Family Name *</label><input id="f-name" type="text" required /></div>
      <div><label>Phone / WhatsApp *</label><input id="f-phone" type="tel" required /></div>
      <div class="wide"><label>Street Address *</label><input id="f-address" type="text" required /></div>
      <div><label>Location / Neighborhood *</label><input id="f-location" type="text" required /></div>
      <div><label>Number of People in Family *</label><input id="f-size" type="number" min="1" value="4" required /></div>
      <div><label>Current Grocer / Store</label><input id="f-grocer" type="text" placeholder="e.g., Local Kirana / Supermarket" /></div>
      <div><label>Avg. Monthly Ration Expenses (₹)</label><input id="f-expense" type="number" min="0" step="100" placeholder="e.g., 6000" /></div>
      <div class="wide"><label>Notes / Extra Items</label><input id="f-notes" type="text" /></div>
    </div>
  </div>
  <div class="card">
    <h2>2. Monthly Required Quantity (kg)</h2>
    <input id="f-search" type="search" placeholder="Search product..." style="margin-bottom:10px;" />
    <div id="f-list"></div>
    <div class="custom-box">
      <h3 style="margin:0 0 4px; font-size:1rem; color:#2f5d46;">+ Add New Products Not Listed Above</h3>
      <p style="margin:0 0 10px; font-size:0.85rem; color:#4e5952;">Need an item not in the list? Enter the product name and monthly quantity (kg).</p>
      <div class="custom-add-row">
        <div style="flex:1 1 200px;">
          <label for="f-custom-name">Product Name</label>
          <input id="f-custom-name" type="text" placeholder="e.g., Cow Ghee, Palm Jaggery" />
        </div>
        <div style="flex:0 0 130px;">
          <label for="f-custom-qty">Qty Needed (kg)</label>
          <input id="f-custom-qty" type="number" min="0.05" step="0.05" placeholder="e.g., 1" />
        </div>
        <button type="button" class="btn-secondary" id="btn-add-custom" style="height:39px;">+ Add Product</button>
      </div>
      <p id="f-custom-err" style="color:#b42318; font-size:0.84rem; font-weight:600; margin:6px 0 0;" hidden></p>
      <div id="f-custom-list" style="margin-top:10px;"></div>
    </div>
  </div>
  <div class="card">
    <h2>3. Submit Your Survey</h2>
    <p id="f-summary" style="font-weight:600;">Selected: 0 products (0 kg)</p>
    <div class="btns">
      <button type="button" class="btn-primary" id="btn-wa">Send on WhatsApp</button>
      <button type="button" class="btn-secondary" id="btn-gsheet"${targetGsheetUrl ? "" : " hidden"}>Submit to Google Sheet</button>
      <button type="button" class="btn-secondary" id="btn-copy">Copy WhatsApp Message</button>
      <button type="button" class="btn-secondary" id="btn-json">Download Response (.json)</button>
    </div>
    <p id="f-msg" style="color:#2f5d46; font-weight:600; margin-top:10px;"></p>
  </div>
</div>
<script>
const PRODUCTS = ${JSON.stringify(surveyProducts)};
const CATS = ${JSON.stringify(CATEGORY_LABELS)};
const TARGET_WA_PHONE = ${JSON.stringify(targetWa)};
const TARGET_GSHEET_URL = ${JSON.stringify(targetGsheetUrl)};
const qty = {};
const customItems = [];
const DRAFT_KEY = "vgro_survey_draft_v1";
const FIELD_IDS = ["f-name", "f-phone", "f-address", "f-location", "f-size", "f-grocer", "f-expense", "f-notes"];
function esc(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function makeCustomId(name) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return slug ? "custom-" + slug : "custom-" + Date.now();
}
function fmt(kg) {
  const r = Math.round(kg * 100) / 100;
  return r > 0 && r < 1 ? Math.round(r * 1000) + " g" : r + " kg";
}
function saveDraft() {
  try {
    const fields = {};
    FIELD_IDS.forEach(id => { fields[id] = document.getElementById(id).value; });
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ fields, qty, customItems }));
  } catch {}
}
function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (d.fields) {
      FIELD_IDS.forEach(id => {
        if (typeof d.fields[id] === "string") document.getElementById(id).value = d.fields[id];
      });
    }
    if (d.qty && typeof d.qty === "object") {
      Object.keys(d.qty).forEach(k => { if (Number(d.qty[k]) > 0) qty[k] = Number(d.qty[k]); });
    }
    if (Array.isArray(d.customItems)) {
      d.customItems.forEach(cp => {
        if (cp && cp.name && Number(cp.qty) > 0) customItems.push({ id: cp.id || makeCustomId(cp.name), name: cp.name, qty: Number(cp.qty) });
      });
    }
  } catch {}
}
function render(q = "") {
  const s = q.trim().toLowerCase();
  const container = document.getElementById("f-list");
  container.innerHTML = Object.keys(CATS).map(cat => {
    const items = PRODUCTS.filter(p => p.category === cat && (!s || p.name.toLowerCase().includes(s)));
    if (!items.length) return "";
    return '<div class="cat-title">' + CATS[cat] + ' (' + items.length + ')</div>' +
      items.map(p => {
        const v = qty[p.id] || 0;
        return '<div class="row"><span>' + p.name + '</span><div class="qty-box">' +
          '<button type="button" class="qty-step" data-step="dec" data-id="' + p.id + '" aria-label="Decrease 50g">−</button>' +
          '<input type="number" min="0" step="0.05" value="' + v + '" data-id="' + p.id + '" />' +
          '<button type="button" class="qty-step" data-step="inc" data-id="' + p.id + '" aria-label="Increase 50g">+</button>' +
          '<span class="unit-tag">' + (v > 0 ? fmt(v) : "—") + '</span></div></div>';
      }).join("");
  }).join("");
}
function renderCustom() {
  const container = document.getElementById("f-custom-list");
  if (!customItems.length) { container.innerHTML = ""; return; }
  container.innerHTML = customItems.map(cp => {
    const v = cp.qty || 0;
    const safeName = esc(cp.name);
    const safeId = esc(cp.id);
    return '<div class="row"><span><strong>' + safeName + '</strong></span><div class="qty-box">' +
      '<button type="button" class="qty-step" data-cstep="dec" data-cid="' + safeId + '" aria-label="Decrease 50g">−</button>' +
      '<input type="number" min="0" step="0.05" value="' + v + '" data-cid="' + safeId + '" />' +
      '<button type="button" class="qty-step" data-cstep="inc" data-cid="' + safeId + '" aria-label="Increase 50g">+</button>' +
      '<span class="unit-tag">' + (v > 0 ? fmt(v) : "—") + '</span>' +
      '<button type="button" class="btn-remove" data-crem="' + safeId + '">Remove</button></div></div>';
  }).join("");
}
function addCustomItem(silent) {
  const nameEl = document.getElementById("f-custom-name");
  const qtyEl = document.getElementById("f-custom-qty");
  const errEl = document.getElementById("f-custom-err");
  const name = nameEl.value.trim();
  const raw = parseFloat(qtyEl.value);
  const v = isNaN(raw) || raw <= 0 ? 0 : Math.round(raw * 100) / 100;
  if (!name || v <= 0) {
    if (!silent) {
      errEl.hidden = false;
      errEl.textContent = !name ? "Please enter a product name." : "Please enter a quantity greater than 0 kg.";
    }
    return false;
  }
  errEl.hidden = true;
  const id = makeCustomId(name);
  const existing = customItems.find(cp => cp.id === id || cp.name.toLowerCase() === name.toLowerCase());
  if (existing) existing.qty = Math.round((existing.qty + v) * 100) / 100;
  else customItems.push({ id, name, qty: v });
  nameEl.value = "";
  qtyEl.value = "";
  if (!silent) nameEl.focus();
  renderCustom();
  updateSummary();
  saveDraft();
  return true;
}
function commitPendingCustom() {
  const name = document.getElementById("f-custom-name").value.trim();
  const raw = parseFloat(document.getElementById("f-custom-qty").value);
  if (name && !isNaN(raw) && raw > 0) addCustomItem(true);
}
function getSelectedItems() {
  const base = PRODUCTS.filter(p => (qty[p.id] || 0) > 0).map(p => ({ id: p.id, name: p.name, category: p.category, qtyKg: qty[p.id] }));
  const extra = customItems.filter(cp => (cp.qty || 0) > 0).map(cp => ({ id: cp.id, name: cp.name, category: "Custom / Requested", qtyKg: cp.qty }));
  return [...base, ...extra];
}
function updateSummary() {
  const sel = getSelectedItems();
  const w = sel.reduce((a, it) => a + it.qtyKg, 0);
  document.getElementById("f-summary").textContent = "Selected: " + sel.length + " products (" + fmt(w) + ")";
}
function buildPayload() {
  commitPendingCustom();
  return {
    name: document.getElementById("f-name").value.trim(),
    phone: document.getElementById("f-phone").value.trim(),
    address: document.getElementById("f-address").value.trim(),
    location: document.getElementById("f-location").value.trim(),
    familySize: Number(document.getElementById("f-size").value) || 4,
    currentGrocer: document.getElementById("f-grocer").value.trim(),
    avgMonthlyExpense: Number(document.getElementById("f-expense").value) || 0,
    notes: document.getElementById("f-notes").value.trim(),
    items: getSelectedItems()
  };
}
function buildWA() {
  const d = buildPayload();
  if (!d.items.length) return "";
  const totalWeight = d.items.reduce((a, it) => a + it.qtyKg, 0);
  const lines = d.items.map((it, i) => {
    const tag = it.category === "Custom / Requested" ? " _(New / Requested)_" : "";
    return (i + 1) + ". " + it.name + tag + " — *" + fmt(it.qtyKg) + "*";
  });
  const msg = [
    "*VGRO MONTHLY REQUIREMENT SURVEY*",
    "--------------------------------",
    "",
    "*Family Details*",
    "• *Name:* " + (d.name || "Not given"),
    "• *Phone:* " + (d.phone || "Not given"),
    "• *Address:* " + (d.address || "Not given"),
    "• *Location:* " + (d.location || "Not given"),
    "• *Family Size:* " + d.familySize + (d.familySize === 1 ? " person" : " people"),
    d.currentGrocer ? "• *Current Grocer:* " + d.currentGrocer : null,
    d.avgMonthlyExpense > 0 ? "• *Avg. Monthly Spend:* ₹" + d.avgMonthlyExpense.toLocaleString("en-IN") : null,
    "",
    "*Monthly Required Quantities*",
    ...lines,
    "",
    "--------------------------------",
    "*Total Items:* " + d.items.length,
    "*Total Weight:* " + fmt(totalWeight),
    d.notes ? "*Notes:* " + d.notes : null
  ].filter(line => line !== null);
  return msg.join("\\n");
}
FIELD_IDS.forEach(id => {
  document.getElementById(id).addEventListener("input", saveDraft);
});
document.getElementById("f-list").addEventListener("click", e => {
  const btn = e.target.closest("button[data-step]");
  if (!btn) return;
  const id = btn.dataset.id;
  const cur = qty[id] || 0;
  const next = btn.dataset.step === "inc" ? cur + 0.05 : cur - 0.05;
  const v = Math.max(0, Math.round(next * 100) / 100);
  if (v <= 0) delete qty[id]; else qty[id] = v;
  const row = btn.closest(".row");
  row.querySelector("input[data-id]").value = v;
  row.querySelector(".unit-tag").textContent = v > 0 ? fmt(v) : "—";
  updateSummary();
  saveDraft();
});
document.getElementById("f-list").addEventListener("input", e => {
  if (!e.target.dataset.id) return;
  const v = Math.max(0, Math.round((parseFloat(e.target.value) || 0) * 100) / 100);
  if (v <= 0) delete qty[e.target.dataset.id]; else qty[e.target.dataset.id] = v;
  e.target.closest(".row").querySelector(".unit-tag").textContent = v > 0 ? fmt(v) : "—";
  updateSummary();
  saveDraft();
});
document.getElementById("btn-add-custom").addEventListener("click", () => addCustomItem(false));
["f-custom-name", "f-custom-qty"].forEach(id => {
  document.getElementById(id).addEventListener("keydown", e => {
    if (e.key === "Enter") { e.preventDefault(); addCustomItem(false); }
  });
});
document.getElementById("f-custom-list").addEventListener("click", e => {
  const rem = e.target.closest("button[data-crem]");
  if (rem) {
    const idx = customItems.findIndex(cp => cp.id === rem.dataset.crem);
    if (idx !== -1) customItems.splice(idx, 1);
    renderCustom();
    updateSummary();
    saveDraft();
    return;
  }
  const btn = e.target.closest("button[data-cstep]");
  if (!btn) return;
  const item = customItems.find(cp => cp.id === btn.dataset.cid);
  if (!item) return;
  const next = btn.dataset.cstep === "inc" ? item.qty + 0.05 : item.qty - 0.05;
  item.qty = Math.max(0, Math.round(next * 100) / 100);
  const row = btn.closest(".row");
  row.querySelector("input[data-cid]").value = item.qty;
  row.querySelector(".unit-tag").textContent = item.qty > 0 ? fmt(item.qty) : "—";
  updateSummary();
  saveDraft();
});
document.getElementById("f-custom-list").addEventListener("input", e => {
  if (!e.target.dataset.cid) return;
  const item = customItems.find(cp => cp.id === e.target.dataset.cid);
  if (!item) return;
  item.qty = Math.max(0, Math.round((parseFloat(e.target.value) || 0) * 100) / 100);
  e.target.closest(".row").querySelector(".unit-tag").textContent = item.qty > 0 ? fmt(item.qty) : "—";
  updateSummary();
  saveDraft();
});
document.getElementById("f-search").addEventListener("input", e => render(e.target.value));
async function sendToGoogleSheet(d) {
  if (!TARGET_GSHEET_URL) return false;
  try {
    await fetch(TARGET_GSHEET_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(d)
    });
    return true;
  } catch {
    return false;
  }
}
document.getElementById("btn-gsheet").addEventListener("click", async () => {
  const d = buildPayload();
  if (!d.name || !d.phone || !d.address || !d.location) {
    alert("Please fill in your Name, Phone, Street Address, and Location first.");
    return;
  }
  if (!d.items.length) {
    alert("Please enter quantity for at least one product.");
    return;
  }
  const btn = document.getElementById("btn-gsheet");
  btn.disabled = true;
  btn.textContent = "Saving...";
  const ok = await sendToGoogleSheet(d);
  btn.disabled = false;
  btn.textContent = "Submit to Google Sheet";
  try { localStorage.setItem("vgro_saved_survey_response", JSON.stringify(d)); } catch {}
  saveDraft();
  document.getElementById("f-msg").textContent = ok
    ? "Submitted directly to the community Google Sheet!"
    : "Could not reach Google Sheet right now. Please use Send on WhatsApp or Download Response (.json).";
});
document.getElementById("btn-wa").addEventListener("click", async () => {
  const d = buildPayload();
  if (!d.name || !d.phone || !d.address || !d.location) {
    alert("Please fill in your Name, Phone, Street Address, and Location first.");
    return;
  }
  if (!d.items.length) {
    alert("Please enter quantity for at least one product.");
    return;
  }
  try { localStorage.setItem("vgro_saved_survey_response", JSON.stringify(d)); } catch {}
  saveDraft();
  sendToGoogleSheet(d);
  try {
    const b = new Blob([JSON.stringify(d, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b);
    a.download = (d.name.replace(/[^a-z0-9]+/gi, "-") || "family") + "-vgro-survey.json";
    a.click();
  } catch {}
  const t = buildWA();
  const base = TARGET_WA_PHONE ? "https://wa.me/" + TARGET_WA_PHONE : "https://wa.me/";
  document.getElementById("f-msg").textContent = TARGET_GSHEET_URL
    ? "Saved to Google Sheet & opening WhatsApp..."
    : "Response saved! Opening WhatsApp to send directly...";
  window.open(base + "?text=" + encodeURIComponent(t), "_blank");
});
document.getElementById("btn-copy").addEventListener("click", async () => { const t = buildWA(); if (t) { await navigator.clipboard.writeText(t); document.getElementById("f-msg").textContent = "Copied! Paste into WhatsApp."; } });
document.getElementById("btn-json").addEventListener("click", () => {
  const d = buildPayload();
  const b = new Blob([JSON.stringify(d, null, 2)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = (d.name || "family") + "-vgro-survey.json"; a.click();
});
loadDraft();
render();
renderCustom();
updateSummary();
<\/script>
</body>
</html>`;

        const blob = new Blob([html], { type: "text/html;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "vgro-community-survey.html";
        a.click();
        URL.revokeObjectURL(url);
        showStatus(
          targetWa
            ? `Downloaded shareable survey (${surveyProducts.length} products) linked to WhatsApp +${targetWa}.`
            : `Downloaded shareable survey (${surveyProducts.length} products). Tip: Enter Your WhatsApp Number above so replies go directly to your phone!`
        );
      });
    }

    if (els.copyGsheetScriptBtn) {
      els.copyGsheetScriptBtn.addEventListener("click", async () => {
        const script = `function doPost(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var respSheet = ss.getSheetByName("Responses") || ss.insertSheet("Responses");
  var itemsSheet = ss.getSheetByName("Item Breakdown") || ss.insertSheet("Item Breakdown");

  if (respSheet.getLastRow() === 0) {
    respSheet.appendRow([
      "Submitted At", "Family Name", "Phone", "Address", "Location",
      "Family Size", "Current Grocer", "Avg Monthly Spend",
      "Total Items", "Total Weight (kg)", "Notes", "Items Summary"
    ]);
  }
  if (itemsSheet.getLastRow() === 0) {
    itemsSheet.appendRow([
      "Submitted At", "Family Name", "Phone", "Location",
      "Product ID", "Product Name", "Category", "Qty (kg)"
    ]);
  }

  var data = JSON.parse(e.postData.contents);
  var now = new Date();
  var items = Array.isArray(data.items) ? data.items : [];
  var totalWeight = 0;
  var summaryParts = [];

  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    var qty = Number(it.qtyKg || 0);
    totalWeight += qty;
    summaryParts.push(it.name + " (" + qty + " kg)");
    itemsSheet.appendRow([
      now,
      data.name || "",
      data.phone || "",
      data.location || "",
      it.id || "",
      it.name || "",
      it.category || "",
      qty
    ]);
  }

  respSheet.appendRow([
    now,
    data.name || "",
    data.phone || "",
    data.address || "",
    data.location || "",
    Number(data.familySize || 4),
    data.currentGrocer || "",
    Number(data.avgMonthlyExpense || 0),
    items.length,
    Math.round(totalWeight * 1000) / 1000,
    data.notes || "",
    summaryParts.join(", ")
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

        try {
          await navigator.clipboard.writeText(script);
          showStatus("Copied Google Sheet Receiver Script! In your Google Sheet: Extensions → Apps Script → paste → Deploy → New deployment → Web app (Anyone) → paste URL into 'Google Sheet Web App URL' below.");
        } catch {
          showStatus("Could not access clipboard. Please allow clipboard access.");
        }
      });
    }

    if (els.copyGoogleFormScriptBtn) {
      els.copyGoogleFormScriptBtn.addEventListener("click", async () => {
        const surveyProducts = products
          .filter((p) => p.includeInSurvey !== false)
          .map((p) => ({ name: p.name, category: CATEGORY_LABELS[p.category] || p.category }));

        const script = `function createVGroSurveyForm() {
  var form = FormApp.create("VGro — Community Monthly Requirement Survey");
  form.setDescription("How VGro Community Wholebuy Works: Families pool their monthly kitchen essentials to buy directly from mills at wholesale mill-gate prices (zero retail markup). Share your monthly required quantity in kg (e.g., 0.05 for 50g, 1 for 1kg, 10 for 10kg). Leave blank if not needed.");

  form.addTextItem().setTitle("Customer / Family Name").setRequired(true);
  form.addTextItem().setTitle("Phone / WhatsApp Number").setRequired(true);
  form.addParagraphTextItem().setTitle("Street Address").setRequired(true);
  form.addTextItem().setTitle("Location / Neighborhood").setRequired(true);
  form.addTextItem().setTitle("Number of People in Family").setRequired(true);
  form.addTextItem().setTitle("Current Grocer / Store");
  form.addTextItem().setTitle("Avg. Monthly Ration Expenses (INR)");

  var products = ${JSON.stringify(surveyProducts, null, 2)};
  var lastCat = "";
  for (var i = 0; i < products.length; i++) {
    if (products[i].category !== lastCat) {
      lastCat = products[i].category;
      form.addSectionHeaderItem().setTitle(lastCat);
    }
    form.addTextItem()
      .setTitle(products[i].name + " — Monthly Required Qty (kg)")
      .setHelpText("Enter from 0.05 (50g) to any kg (e.g., 1, 5, 10). Leave blank if 0.");
  }
  form.addSectionHeaderItem().setTitle("New Products Not Listed Above");
  form.addParagraphTextItem()
    .setTitle("Additional Products & Monthly Qty Needed (kg)")
    .setHelpText("List any extra products you need and the monthly quantity in kg (e.g., Cow Ghee - 1 kg, Palm Jaggery - 2 kg).");
  Logger.log("Form created! Shareable link: " + form.getPublishedUrl());
}`;

        try {
          await navigator.clipboard.writeText(script);
          showStatus(`Copied Google Form Auto-Builder Script (${surveyProducts.length} products)! Paste into script.google.com -> Run createVGroSurveyForm() to generate a live Google Form.`);
        } catch {
          showStatus("Could not access clipboard. Please allow clipboard access.");
        }
      });
    }

    if (els.uploadResponseInput) {
      els.uploadResponseInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            const payload = JSON.parse(reader.result);
            const res = await fetch("/api/submissions", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Upload failed");
            loadMasterList();
            showStatus(`Imported family response (#${data.submissionId}) into Master Purchase List!`);
          } catch (err) {
            showStatus(`Could not import response: ${err.message}`);
          }
        };
        reader.readAsText(file);
      });
    }

    els.copyWaInviteBtn.addEventListener("click", async () => {
      const storeUrl = new URL("survey.html", window.location.href).href;
      const inviteText = [
        `*VGro — Community Wholebuy Groceries*`,
        `Inflation biting into your finances? So it does in ours. Let's solve that problem by buying for ourselves at wholesale quantities and distributing it amongst ourselves!`,
        ``,
        `We are pooling our monthly kitchen essentials directly from mills at *wholesale mill-gate prices* (zero retail markup).`,
        ``,
        `Please fill in your family's *Monthly Required Quantity* for each product in our survey form here:`,
        `${storeUrl}`,
        ``,
        `Once filled, click *"Send on WhatsApp"* to share your family's requirement directly with us!`
      ].join("\n");

      try {
        await navigator.clipboard.writeText(inviteText);
        showStatus("Copied WhatsApp community invite message! Paste it into your WhatsApp group.");
      } catch {
        window.open(`https://wa.me/?text=${encodeURIComponent(inviteText)}`, "_blank");
      }
    });

    els.downloadBlankCsvBtn.addEventListener("click", () => {
      const csvEscape = (val) => `"${String(val).replace(/"/g, '""')}"`;
      const surveyProducts = products.filter((p) => p.includeInSurvey !== false);
      const rows = [
        ["VGro — Community Wholebuy Monthly Requirement Survey"],
        ["Customer / Family Name", ""],
        ["Phone Number", ""],
        ["Street Address", ""],
        ["Location / Neighborhood", ""],
        ["Number of People in Family", ""],
        ["Current Grocer / Store", ""],
        ["Avg. Monthly Ration Expenses (INR)", ""],
        [],
        ["#", "Category", "Product Name", "Monthly Required Qty (kg)"]
      ];

      surveyProducts.forEach((p, idx) => {
        rows.push([
          idx + 1,
          CATEGORY_LABELS[p.category] || p.category,
          p.name,
          "" // Blank column for family's monthly required quantity
        ]);
      });

      const csvContent = "\uFEFF" + rows.map((r) => r.map(csvEscape).join(",")).join("\r\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "vgro-monthly-requirement-survey.csv";
      a.click();
      URL.revokeObjectURL(url);
      showStatus(`Downloaded blank survey sheet (${surveyProducts.length} products, no prices).`);
    });

    els.exportBtn.addEventListener("click", () => {
      const payload = { settings, products };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "vgro-price-sheet.json";
      a.click();
      URL.revokeObjectURL(url);
    });

    els.importInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          if (Array.isArray(data.products)) {
            products = data.products;
            VGroStore.saveCatalog(products);
          }
          if (data.settings && typeof data.settings.handlingFeePerKg === "number") {
            settings = data.settings;
            VGroStore.saveSettings(settings);
            els.handlingInput.value = settings.handlingFeePerKg;
          }
          renderTable();
          showStatus(`Imported ${products.length} products from JSON.`);
        } catch {
          showStatus("Invalid JSON file. Please export a valid VGro price sheet first.");
        }
      };
      reader.readAsText(file);
    });

    els.resetBtn.addEventListener("click", async () => {
      VGroStore.resetAll();
      try {
        await fetch("/api/catalog", { method: "DELETE" });
      } catch {
        // Ignore if offline
      }
      products = VGroStore.getCatalog();
      settings = VGroStore.getSettings();
      els.handlingInput.value = settings.handlingFeePerKg;
      renderTable();
      showStatus("Reset all prices and products to the default 104-item mill sheet.");
    });

    if (els.refreshMasterBtn) {
      els.refreshMasterBtn.addEventListener("click", loadMasterList);
    }

    if (els.downloadMasterCsvBtn) {
      els.downloadMasterCsvBtn.addEventListener("click", () => {
        const csvEscape = (v) => `"${String(v).replace(/"/g, '""')}"`;
        const rows = [
          ["VGro Master Purchase List (Aggregated from Community Survey DB)"],
          ["Total Families Submitted", lastMasterData.totalSubmissions],
          ["Total Weight (kg)", lastMasterData.totalWeightKg],
          [],
          ["#", "Product Name", "Category", "Families Requesting", "Master Qty Needed (kg)", "Mill Price (INR/kg)", "Est. Mill Cost (INR)"]
        ];
        lastMasterData.masterItems.forEach((item, idx) => {
          const match = products.find((p) => p.id === item.product_id);
          const millPrice = match ? Number(match.millPricePerKg) || 0 : 0;
          rows.push([
            idx + 1,
            item.product_name,
            CATEGORY_LABELS[item.category] || item.category,
            item.family_count,
            item.total_qty_kg,
            millPrice,
            Math.round(millPrice * item.total_qty_kg * 100) / 100
          ]);
        });
        const csv = "\uFEFF" + rows.map((r) => r.map(csvEscape).join(",")).join("\r\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "vgro-master-purchase-list.csv";
        a.click();
        URL.revokeObjectURL(url);
      });
    }

    if (els.submissionsTbody) {
      els.submissionsTbody.addEventListener("click", async (e) => {
        const btn = e.target.closest("button[data-del-sub]");
        if (!btn) return;
        const id = btn.dataset.delSub;
        await fetch(`/api/submissions/${id}`, { method: "DELETE" });
        loadMasterList();
        showStatus(`Removed submission #${id} and recalculated Master Purchase List.`);
      });
    }

    if (els.adminDbTabs) {
      els.adminDbTabs.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-admin-tab]");
        if (!btn) return;
        const tab = btn.dataset.adminTab;
        els.adminDbTabs.querySelectorAll("button[data-admin-tab]").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
        });
        if (els.panelDashboard) els.panelDashboard.hidden = tab !== "dashboard";
        if (els.panelMaster) els.panelMaster.hidden = tab !== "master";
        if (els.panelSubmissions) els.panelSubmissions.hidden = tab !== "submissions";
      });
    }
  }

  function formatWeight(kg) {
    const r = Math.round(kg * 1000) / 1000;
    if (r > 0 && r < 1) return `${Math.round(r * 1000)} g`;
    return `${Number.isInteger(r) ? r : r.toFixed(2).replace(/\.?0+$/, "")} kg`;
  }

  function formatMoney(val) {
    const r = Math.round(val * 100) / 100;
    return `₹${r.toLocaleString("en-IN", { minimumFractionDigits: Number.isInteger(r) ? 0 : 2, maximumFractionDigits: 2 })}`;
  }

  async function loadMasterList() {
    try {
      const res = await fetch("/api/master-list");
      if (!res.ok) throw new Error("API unavailable");
      const data = await res.json();
      lastMasterData = data;

      let totalMillCost = 0;
      let totalRetailCost = 0;
      const totalSubs = Number(data.totalSubmissions || 0);

      if (data.masterItems.length === 0) {
        els.masterTbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color: var(--ink-muted); padding: 1.5rem;">No survey forms submitted yet. Submit a form on survey.html to build the Master Purchase List.</td></tr>`;
        if (els.dashIngredientsTbody) {
          els.dashIngredientsTbody.innerHTML = `<tr><td colspan="10" style="text-align:center; color: var(--ink-muted); padding: 1.5rem;">No survey data yet.</td></tr>`;
        }
      } else {
        els.masterTbody.innerHTML = data.masterItems
          .map((item, idx) => {
            const match = products.find((p) => p.id === item.product_id);
            const millPrice = match ? Number(match.millPricePerKg) || 0 : 0;
            const retailPrice = match ? Number(match.retailPricePerKg) || 0 : 0;
            const estCost = millPrice * item.total_qty_kg;
            const estRetail = retailPrice * item.total_qty_kg;
            totalMillCost += estCost;
            totalRetailCost += estRetail;
            return `
              <tr>
                <td class="mono">${idx + 1}</td>
                <td><strong>${escapeAttr(item.product_name)}</strong></td>
                <td style="color: var(--ink-muted); font-size: 0.8rem;">${CATEGORY_LABELS[item.category] || item.category}</td>
                <td class="mono" style="text-align: right;">${item.family_count}</td>
                <td class="mono" style="text-align: right;"><strong>${formatWeight(item.total_qty_kg)}</strong></td>
                <td class="mono" style="text-align: right;">${millPrice > 0 ? formatMoney(millPrice) : "TBD"}</td>
                <td class="mono" style="text-align: right;"><strong>${formatMoney(estCost)}</strong></td>
              </tr>
            `;
          })
          .join("");

        if (els.dashIngredientsTbody) {
          els.dashIngredientsTbody.innerHTML = data.masterItems
            .map((item, idx) => {
              const match = products.find((p) => p.id === item.product_id);
              const millPrice = match ? Number(match.millPricePerKg) || 0 : 0;
              const retailPrice = match ? Number(match.retailPricePerKg) || 0 : 0;
              const estCost = millPrice * item.total_qty_kg;
              const estRetail = retailPrice * item.total_qty_kg;
              const estSavings = Math.max(0, estRetail - estCost);
              const avgReq = Number(item.avg_qty_kg ?? (item.family_count > 0 ? item.total_qty_kg / item.family_count : 0));
              const avgAll = totalSubs > 0 ? item.total_qty_kg / totalSubs : 0;
              return `
                <tr>
                  <td class="mono">${idx + 1}</td>
                  <td><strong>${escapeAttr(item.product_name)}</strong></td>
                  <td style="color: var(--ink-muted); font-size: 0.8rem;">${CATEGORY_LABELS[item.category] || item.category}</td>
                  <td class="mono" style="text-align: right;">${item.family_count}</td>
                  <td class="mono" style="text-align: right;"><strong>${formatWeight(item.total_qty_kg)}</strong></td>
                  <td class="mono" style="text-align: right;">${formatWeight(avgReq)}</td>
                  <td class="mono" style="text-align: right;">${formatWeight(avgAll)}</td>
                  <td class="mono" style="text-align: right;">${millPrice > 0 ? formatMoney(millPrice) : "TBD"}</td>
                  <td class="mono" style="text-align: right;"><strong>${formatMoney(estCost)}</strong></td>
                  <td class="mono" style="text-align: right; color: var(--sage); font-weight: 700;">${estSavings > 0 ? formatMoney(estSavings) : "—"}</td>
                </tr>
              `;
            })
            .join("");
        }
      }

      els.masterSubCount.textContent = String(totalSubs);
      els.masterProdCount.textContent = String(data.masterItems.length);
      els.masterTotalKg.textContent = formatWeight(data.totalWeightKg);
      els.masterMillCost.textContent = formatMoney(totalMillCost);
      if (els.tabSubsBtn) els.tabSubsBtn.textContent = `All Submissions (${totalSubs})`;

      const totalPeople = (data.submissions || []).reduce((sum, s) => sum + (Number(s.family_size) || 0), 0);
      const avgWeight = totalSubs > 0 ? Number(data.totalWeightKg || 0) / totalSubs : 0;
      const avgBasketVal = totalSubs > 0 ? totalMillCost / totalSubs : 0;
      const totalSavings = Math.max(0, totalRetailCost - totalMillCost);
      const savingsPct = totalRetailCost > 0 ? Math.round((totalSavings / totalRetailCost) * 100) : 0;

      if (els.dashTotalSubs) els.dashTotalSubs.textContent = String(totalSubs);
      if (els.dashTotalPeople) els.dashTotalPeople.textContent = `${totalPeople} people covered`;
      if (els.dashTotalWeight) els.dashTotalWeight.textContent = formatWeight(data.totalWeightKg || 0);
      if (els.dashAvgWeight) els.dashAvgWeight.textContent = `Avg: ${formatWeight(avgWeight)} / family`;
      if (els.dashTotalMillValue) els.dashTotalMillValue.textContent = formatMoney(totalMillCost);
      if (els.dashAvgBasketValue) els.dashAvgBasketValue.textContent = `Avg: ${formatMoney(avgBasketVal)} / family`;
      if (els.dashTotalRetailValue) els.dashTotalRetailValue.textContent = formatMoney(totalRetailCost);
      if (els.dashTotalSavings) els.dashTotalSavings.textContent = `Saved: ${formatMoney(totalSavings)} (${savingsPct}%)`;

      const basketValueBySub = {};
      (data.submissionItems || []).forEach((it) => {
        const match = products.find((p) => p.id === it.product_id);
        const millPrice = match ? Number(match.millPricePerKg) || 0 : 0;
        basketValueBySub[it.submission_id] = (basketValueBySub[it.submission_id] || 0) + millPrice * Number(it.qty_kg || 0);
      });

      if (els.dashFamilySizeTbody) {
        const brackets = [
          { label: "1–2 People (Singles & Couples)", test: (n) => n <= 2 },
          { label: "3–4 People (Nuclear Family)", test: (n) => n >= 3 && n <= 4 },
          { label: "5–6 People (Large Family)", test: (n) => n >= 5 && n <= 6 },
          { label: "7+ People (Joint / Extended)", test: (n) => n >= 7 }
        ];
        const subsList = data.submissions || [];
        if (subsList.length === 0) {
          els.dashFamilySizeTbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color: var(--ink-muted); padding: 1.25rem;">No submissions yet.</td></tr>`;
        } else {
          els.dashFamilySizeTbody.innerHTML = brackets
            .map((b) => {
              const group = subsList.filter((s) => b.test(Number(s.family_size) || 4));
              if (group.length === 0) {
                return `
                  <tr style="color: var(--ink-muted);">
                    <td>${b.label}</td>
                    <td class="mono" style="text-align: right;">0</td>
                    <td class="mono" style="text-align: right;">0</td>
                    <td class="mono" style="text-align: right;">—</td>
                    <td class="mono" style="text-align: right;">—</td>
                    <td class="mono" style="text-align: right;">—</td>
                    <td class="mono" style="text-align: right;">—</td>
                    <td class="mono" style="text-align: right;">—</td>
                  </tr>
                `;
              }
              const people = group.reduce((a, s) => a + (Number(s.family_size) || 0), 0);
              const itemsSum = group.reduce((a, s) => a + (Number(s.item_count) || 0), 0);
              const weightSum = group.reduce((a, s) => a + (Number(s.total_qty_kg) || 0), 0);
              const basketSum = group.reduce((a, s) => a + (basketValueBySub[s.id] || 0), 0);
              const spendReported = group.filter((s) => Number(s.avg_monthly_expense) > 0);
              const avgSpend = spendReported.length
                ? spendReported.reduce((a, s) => a + Number(s.avg_monthly_expense), 0) / spendReported.length
                : 0;
              return `
                <tr>
                  <td><strong>${b.label}</strong></td>
                  <td class="mono" style="text-align: right;">${group.length}</td>
                  <td class="mono" style="text-align: right;">${people}</td>
                  <td class="mono" style="text-align: right;">${(itemsSum / group.length).toFixed(1)}</td>
                  <td class="mono" style="text-align: right;"><strong>${formatWeight(weightSum / group.length)}</strong></td>
                  <td class="mono" style="text-align: right;">${people > 0 ? formatWeight(weightSum / people) : "—"}</td>
                  <td class="mono" style="text-align: right;"><strong>${formatMoney(basketSum / group.length)}</strong></td>
                  <td class="mono" style="text-align: right;">${avgSpend > 0 ? formatMoney(avgSpend) : "—"}</td>
                </tr>
              `;
            })
            .join("");
        }
      }

      if (els.dashCategoryTbody) {
        if (data.masterItems.length === 0) {
          els.dashCategoryTbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color: var(--ink-muted); padding: 1.25rem;">No category data yet.</td></tr>`;
        } else {
          const byCat = {};
          data.masterItems.forEach((item) => {
            const cat = item.category || "Other";
            if (!byCat[cat]) byCat[cat] = { cat, count: 0, qty: 0, mill: 0, retail: 0 };
            const match = products.find((p) => p.id === item.product_id);
            const millPrice = match ? Number(match.millPricePerKg) || 0 : 0;
            const retailPrice = match ? Number(match.retailPricePerKg) || 0 : 0;
            byCat[cat].count += 1;
            byCat[cat].qty += Number(item.total_qty_kg || 0);
            byCat[cat].mill += millPrice * Number(item.total_qty_kg || 0);
            byCat[cat].retail += retailPrice * Number(item.total_qty_kg || 0);
          });
          const totalWt = Number(data.totalWeightKg || 0);
          els.dashCategoryTbody.innerHTML = Object.values(byCat)
            .sort((a, b) => b.qty - a.qty)
            .map((c) => {
              const share = totalWt > 0 ? Math.round((c.qty / totalWt) * 1000) / 10 : 0;
              const sav = Math.max(0, c.retail - c.mill);
              return `
                <tr>
                  <td><strong>${escapeAttr(CATEGORY_LABELS[c.cat] || c.cat)}</strong></td>
                  <td class="mono" style="text-align: right;">${c.count}</td>
                  <td class="mono" style="text-align: right;"><strong>${formatWeight(c.qty)}</strong></td>
                  <td class="mono" style="text-align: right;">${share}%</td>
                  <td class="mono" style="text-align: right;"><strong>${formatMoney(c.mill)}</strong></td>
                  <td class="mono" style="text-align: right; color: var(--sage); font-weight: 700;">${sav > 0 ? formatMoney(sav) : "—"}</td>
                </tr>
              `;
            })
            .join("");
        }
      }

      if (data.submissions.length === 0) {
        els.submissionsTbody.innerHTML = `<tr><td colspan="12" style="text-align:center; color: var(--ink-muted); padding: 1.25rem;">No family submissions recorded yet.</td></tr>`;
      } else {
        els.submissionsTbody.innerHTML = data.submissions
          .map((s) => {
            const formId = s.form_id || `VGRO-${String(s.id).padStart(4, "0")}`;
            const subDate = s.submitted_at ? new Date(s.submitted_at).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" }) : "—";
            const basketVal = basketValueBySub[s.id] || 0;
            return `
            <tr>
              <td class="mono"><strong>${escapeAttr(formId)}</strong></td>
              <td style="font-size: 0.8rem; color: var(--ink-muted);">${escapeAttr(subDate)}</td>
              <td><strong>${escapeAttr(s.customer_name)}</strong></td>
              <td>${escapeAttr(s.phone)}</td>
              <td>${escapeAttr(s.location)}</td>
              <td>${escapeAttr(s.current_grocer || "—")}</td>
              <td class="mono" style="text-align: right;">${Number(s.avg_monthly_expense) > 0 ? formatMoney(Number(s.avg_monthly_expense)) : "—"}</td>
              <td class="mono" style="text-align: right;">${s.family_size}</td>
              <td class="mono" style="text-align: right;">${s.item_count || 0}</td>
              <td class="mono" style="text-align: right;"><strong>${formatWeight(s.total_qty_kg)}</strong></td>
              <td class="mono" style="text-align: right;"><strong>${formatMoney(basketVal)}</strong></td>
              <td>
                <button type="button" class="btn btn-danger-outline btn-sm" data-del-sub="${s.id}" title="Delete submission">✕</button>
              </td>
            </tr>
          `;
          })
          .join("");
      }
    } catch {
      els.masterTbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color: var(--danger); padding: 1.25rem;">Database server not reachable. Make sure server.py is running on port 9001.</td></tr>`;
    }
  }

  renderTable();
  initFromServer();
  loadMasterList();
  bindEvents();
})();
