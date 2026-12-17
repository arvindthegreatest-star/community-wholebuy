(() => {
  let products = VGroStore.getCatalog();
  let settings = VGroStore.getSettings();
  let filterCat = "all";
  let filterSurvey = "all";
  let searchQuery = "";

  const els = {
    handlingInput: document.getElementById("admin-handling-fee"),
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
    exportBtn: document.getElementById("export-json-btn"),
    importInput: document.getElementById("import-json-input"),
    resetBtn: document.getElementById("reset-defaults-btn"),
    refreshMasterBtn: document.getElementById("refresh-master-btn"),
    downloadMasterCsvBtn: document.getElementById("download-master-csv-btn"),
    clearAllSubmissionsBtn: document.getElementById("clear-all-submissions-btn"),
    markupRice: document.getElementById("markup-rice"),
    markupPulses: document.getElementById("markup-pulses"),
    markupSpices: document.getElementById("markup-spices"),
    markupOils: document.getElementById("markup-oils"),
    markupPantry: document.getElementById("markup-pantry"),
    applyCategoryMarkupsBtn: document.getElementById("apply-category-markups-btn"),
    masterSubCount: document.getElementById("master-sub-count"),
    masterProdCount: document.getElementById("master-prod-count"),
    masterTotalKg: document.getElementById("master-total-kg"),
    masterMillCost: document.getElementById("master-mill-cost"),
    masterTbody: document.getElementById("master-tbody"),
    submissionsTbody: document.getElementById("submissions-tbody"),
    subDetailCard: document.getElementById("submission-detail-card"),
    subDetailFormId: document.getElementById("sub-detail-form-id"),
    subDetailName: document.getElementById("sub-detail-name"),
    subDetailMeta: document.getElementById("sub-detail-meta"),
    subDetailNotes: document.getElementById("sub-detail-notes"),
    subDetailTbody: document.getElementById("sub-detail-tbody"),
    subDetailTfoot: document.getElementById("sub-detail-tfoot"),
    subDetailCloseBtn: document.getElementById("sub-detail-close-btn"),
    adminDbTabs: document.getElementById("admin-db-tabs"),
    adminMainTabs: document.getElementById("admin-main-tabs"),
    mainSurveys: document.getElementById("admin-main-surveys"),
    mainInvites: document.getElementById("admin-main-invites"),
    mainCatalog: document.getElementById("admin-main-catalog"),
    tabInvitesBtn: document.getElementById("admin-tab-invites-btn"),
    adminInviteTabs: document.getElementById("admin-invite-tabs"),
    subtabAppsBtn: document.getElementById("admin-subtab-apps-btn"),
    subtabInvitedBtn: document.getElementById("admin-subtab-invited-btn"),
    invPanelApps: document.getElementById("admin-inv-panel-apps"),
    invPanelInvited: document.getElementById("admin-inv-panel-invited"),
    refreshInvitesBtn: document.getElementById("refresh-invites-btn"),
    appLocationFilter: document.getElementById("app-location-filter"),
    appStatusFilter: document.getElementById("app-status-filter"),
    appSummaryLabel: document.getElementById("app-summary-label"),
    applicationsTbody: document.getElementById("applications-tbody"),
    addInviteForm: document.getElementById("add-invite-form"),
    invPhone: document.getElementById("inv-phone"),
    invName: document.getElementById("inv-name"),
    invLocation: document.getElementById("inv-location"),
    invNote: document.getElementById("inv-note"),
    invitesTbody: document.getElementById("invites-tbody"),
    adminCatalogTabs: document.getElementById("admin-catalog-tabs"),
    catPanelTable: document.getElementById("admin-cat-panel-table"),
    catPanelAdd: document.getElementById("admin-cat-panel-add"),
    catPanelSettings: document.getElementById("admin-cat-panel-settings"),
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
      const res = await fetch("/api/catalog", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `HTTP ${res.status}`);
      }
    } catch (err) {
      showStatus(`Warning: Saved locally, but failed to sync to database (${err.message}).`);
      return;
    }
    if (msg) showStatus(msg);
  }

  async function persistSettings(msg) {
    VGroStore.saveSettings(settings);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings)
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `HTTP ${res.status}`);
      }
    } catch (err) {
      showStatus(`Warning: Settings saved locally, but failed to sync to database (${err.message}).`);
      return;
    }
    if (msg) showStatus(msg);
  }

  async function initFromServer() {
    try {
      const res = await fetch("/api/catalog", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.products)) {
        products = data.products;
        VGroStore.saveCatalog(products);
      }
      if (data.settings) {
        if (typeof data.settings.handlingFeePerKg === "number") {
          settings.handlingFeePerKg = data.settings.handlingFeePerKg;
          els.handlingInput.value = settings.handlingFeePerKg;
        }
        if (data.settings.categoryMarkups) {
          settings.categoryMarkups = { ...DEFAULT_SETTINGS.categoryMarkups, ...data.settings.categoryMarkups };
          syncMarkupInputs();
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

  function syncMarkupInputs() {
    const m = { ...DEFAULT_SETTINGS.categoryMarkups, ...(settings.categoryMarkups || {}) };
    if (els.markupRice) els.markupRice.value = m.rice;
    if (els.markupPulses) els.markupPulses.value = m.pulses;
    if (els.markupSpices) els.markupSpices.value = m.spices;
    if (els.markupOils) els.markupOils.value = m.oils;
    if (els.markupPantry) els.markupPantry.value = m.pantry;
  }

  function bindEvents() {
    els.handlingInput.value = settings.handlingFeePerKg;
    syncMarkupInputs();

    els.saveHandlingBtn.addEventListener("click", () => {
      const fee = Math.max(0, parseFloat(els.handlingInput.value) || 0);
      settings.handlingFeePerKg = fee;
      persistSettings(`Saved handling charge: ₹${fee}/kg.`);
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
      const cat = els.newCategory.value;
      const markups = { ...DEFAULT_SETTINGS.categoryMarkups, ...(settings.categoryMarkups || {}) };
      const pct = Number(markups[cat] ?? 25);
      const retailPrice = Math.max(millPrice, parseFloat(els.newRetailPrice.value) || Math.round(millPrice * (1 + pct / 100)));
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

    if (els.applyCategoryMarkupsBtn) {
      els.applyCategoryMarkupsBtn.addEventListener("click", async () => {
        const markups = {
          rice: Math.max(0, parseFloat(els.markupRice.value) || 0),
          pulses: Math.max(0, parseFloat(els.markupPulses.value) || 0),
          spices: Math.max(0, parseFloat(els.markupSpices.value) || 0),
          oils: Math.max(0, parseFloat(els.markupOils.value) || 0),
          pantry: Math.max(0, parseFloat(els.markupPantry.value) || 0)
        };
        settings.categoryMarkups = markups;
        products.forEach((p) => {
          const mill = Number(p.millPricePerKg) || 0;
          const pct = Number(markups[p.category] ?? 25);
          p.retailPricePerKg = mill > 0 ? Math.round(mill * (1 + pct / 100)) : 0;
        });
        renderTable();
        await persistSettings();
        await persistCatalog(`Recalculated retail prices for all ${products.length} products by category markup.`);
      });
    }

    if (els.clearAllSubmissionsBtn) {
      els.clearAllSubmissionsBtn.addEventListener("click", async () => {
        if (!window.confirm("Delete ALL submitted survey forms and reset Form IDs back to VGRO-0001? This cannot be undone.")) {
          return;
        }
        const res = await fetch("/api/submissions/clear", { method: "POST" });
        if (!res.ok) {
          showStatus("Could not clear submissions.");
          return;
        }
        await loadMasterList();
        showStatus("Database cleared! Next submission will start at VGRO-0001.");
      });
    }

    if (els.subDetailCloseBtn) {
      els.subDetailCloseBtn.addEventListener("click", () => {
        if (els.subDetailCard) els.subDetailCard.hidden = true;
      });
    }

    if (els.submissionsTbody) {
      els.submissionsTbody.addEventListener("click", async (e) => {
        const viewBtn = e.target.closest("button[data-view-sub]");
        if (viewBtn) {
          showSubmissionDetail(Number(viewBtn.dataset.viewSub));
          return;
        }
        const btn = e.target.closest("button[data-del-sub]");
        if (!btn) return;
        const id = btn.dataset.delSub;
        await fetch(`/api/submissions/${id}`, { method: "DELETE" });
        if (els.subDetailCard) els.subDetailCard.hidden = true;
        loadMasterList();
        showStatus(`Removed submission #${id} and recalculated Master Purchase List.`);
      });
    }

    if (els.adminMainTabs) {
      els.adminMainTabs.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-main-tab]");
        if (!btn) return;
        const tab = btn.dataset.mainTab;
        els.adminMainTabs.querySelectorAll("button[data-main-tab]").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
        });
        if (els.mainSurveys) els.mainSurveys.hidden = tab !== "surveys";
        if (els.mainInvites) els.mainInvites.hidden = tab !== "invites";
        if (els.mainCatalog) els.mainCatalog.hidden = tab !== "catalog";
      });
    }

    if (els.adminInviteTabs) {
      els.adminInviteTabs.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-invite-tab]");
        if (!btn) return;
        const tab = btn.dataset.inviteTab;
        els.adminInviteTabs.querySelectorAll("button[data-invite-tab]").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
        });
        if (els.invPanelApps) els.invPanelApps.hidden = tab !== "apps";
        if (els.invPanelInvited) els.invPanelInvited.hidden = tab !== "invited";
      });
    }

    if (els.refreshInvitesBtn) {
      els.refreshInvitesBtn.addEventListener("click", loadInvitesAndApps);
    }

    if (els.appLocationFilter) {
      els.appLocationFilter.addEventListener("input", renderApplications);
    }
    if (els.appStatusFilter) {
      els.appStatusFilter.addEventListener("change", renderApplications);
    }

    if (els.applicationsTbody) {
      els.applicationsTbody.addEventListener("click", async (e) => {
        const actBtn = e.target.closest("button[data-app-action]");
        if (actBtn) {
          const id = Number(actBtn.dataset.appId);
          const action = actBtn.dataset.appAction;
          const res = await fetch("/api/applications", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, action })
          });
          if (res.ok) {
            await loadInvitesAndApps();
            showStatus(
              action === "approve"
                ? "Application approved & phone number added to Invited list!"
                : `Application status updated (${action}).`
            );
          }
          return;
        }
        const delBtn = e.target.closest("button[data-app-del]");
        if (delBtn) {
          await fetch(`/api/applications?id=${delBtn.dataset.appDel}`, { method: "DELETE" });
          await loadInvitesAndApps();
          showStatus("Removed application.");
        }
      });
    }

    if (els.addInviteForm) {
      els.addInviteForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const phone = els.invPhone.value.trim();
        const name = els.invName.value.trim();
        const location = els.invLocation.value.trim();
        const note = els.invNote.value.trim();
        if (!phone) return;
        const res = await fetch("/api/invites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone, name, location, note })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          showStatus(data.error || "Could not invite phone number.");
          return;
        }
        els.addInviteForm.reset();
        await loadInvitesAndApps();
        showStatus(`Invited ${phone}${name ? ` (${name})` : ""}! They can now submit the survey form.`);
      });
    }

    if (els.invitesTbody) {
      els.invitesTbody.addEventListener("click", async (e) => {
        const btn = e.target.closest("button[data-inv-del]");
        if (!btn) return;
        await fetch(`/api/invites?id=${btn.dataset.invDel}`, { method: "DELETE" });
        await loadInvitesAndApps();
        showStatus("Revoked invite for that phone number.");
      });
    }

    if (els.adminCatalogTabs) {
      els.adminCatalogTabs.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-cat-tab]");
        if (!btn) return;
        const tab = btn.dataset.catTab;
        els.adminCatalogTabs.querySelectorAll("button[data-cat-tab]").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
        });
        if (els.catPanelTable) els.catPanelTable.hidden = tab !== "table";
        if (els.catPanelAdd) els.catPanelAdd.hidden = tab !== "add";
        if (els.catPanelSettings) els.catPanelSettings.hidden = tab !== "settings";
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

  function showSubmissionDetail(subId) {
    if (!els.subDetailCard) return;
    const sub = (lastMasterData.submissions || []).find((s) => Number(s.id) === subId);
    if (!sub) return;

    const formId = sub.form_id || `VGRO-${String(sub.id).padStart(4, "0")}`;
    const subDate = sub.submitted_at ? new Date(sub.submitted_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "";
    const metaParts = [
      sub.phone ? `Ph: ${sub.phone}` : "",
      sub.address || "",
      sub.location || "",
      `Family: ${sub.family_size} ${Number(sub.family_size) === 1 ? "person" : "people"}`,
      sub.current_grocer ? `Grocer: ${sub.current_grocer}` : "",
      Number(sub.avg_monthly_expense) > 0 ? `Reported Spend: ${formatMoney(Number(sub.avg_monthly_expense))}` : "",
      subDate ? `Submitted: ${subDate}` : ""
    ].filter(Boolean);

    els.subDetailFormId.textContent = formId;
    els.subDetailName.textContent = sub.customer_name;
    els.subDetailMeta.textContent = metaParts.join(" · ");
    if (sub.notes) {
      els.subDetailNotes.hidden = false;
      els.subDetailNotes.textContent = `Notes: ${sub.notes}`;
    } else {
      els.subDetailNotes.hidden = true;
    }

    const items = (lastMasterData.submissionItems || []).filter((it) => Number(it.submission_id) === subId);
    let totalQty = 0;
    let totalCost = 0;

    if (items.length === 0) {
      els.subDetailTbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color: var(--ink-muted); padding: 1rem;">No items found for this submission.</td></tr>`;
      els.subDetailTfoot.innerHTML = "";
    } else {
      els.subDetailTbody.innerHTML = items
        .map((it, idx) => {
          const match = products.find((p) => p.id === it.product_id);
          const name = it.product_name || (match ? match.name : it.product_id);
          const cat = it.category || (match ? match.category : "");
          const qty = Number(it.qty_kg || 0);
          const millPrice = match ? Number(match.millPricePerKg) || 0 : 0;
          const cost = millPrice * qty;
          totalQty += qty;
          totalCost += cost;
          return `
            <tr>
              <td class="mono">${idx + 1}</td>
              <td><strong>${escapeAttr(name)}</strong></td>
              <td style="color: var(--ink-muted); font-size: 0.8rem;">${escapeAttr(CATEGORY_LABELS[cat] || cat)}</td>
              <td class="mono" style="text-align: right;"><strong>${formatWeight(qty)}</strong></td>
              <td class="mono" style="text-align: right;">${millPrice > 0 ? formatMoney(millPrice) : "TBD"}</td>
              <td class="mono" style="text-align: right;"><strong>${formatMoney(cost)}</strong></td>
            </tr>
          `;
        })
        .join("");

      els.subDetailTfoot.innerHTML = `
        <tr>
          <td colspan="3"><strong>TOTAL (${items.length} items)</strong></td>
          <td class="mono" style="text-align: right;"><strong>${formatWeight(totalQty)}</strong></td>
          <td class="mono" style="text-align: right;">—</td>
          <td class="mono" style="text-align: right; color: var(--sage);"><strong>${formatMoney(totalCost)}</strong></td>
        </tr>
      `;
    }

    els.subDetailCard.hidden = false;
    els.subDetailCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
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
      const res = await fetch("/api/master-list", { cache: "no-store" });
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
        els.submissionsTbody.innerHTML = `<tr><td colspan="13" style="text-align:center; color: var(--ink-muted); padding: 1.25rem;">No family submissions recorded yet.</td></tr>`;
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
                <button type="button" class="btn btn-secondary btn-sm" data-view-sub="${s.id}">View Items</button>
              </td>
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

  let cachedInvites = [];
  let cachedApps = [];

  async function loadInvitesAndApps() {
    try {
      const [invRes, appRes] = await Promise.all([
        fetch("/api/invites", { cache: "no-store" }),
        fetch("/api/applications", { cache: "no-store" })
      ]);
      if (invRes.ok) {
        const invData = await invRes.json();
        cachedInvites = invData.invites || [];
      }
      if (appRes.ok) {
        const appData = await appRes.json();
        cachedApps = appData.applications || [];
      }
      const pendingCount = cachedApps.filter((a) => a.status === "pending").length;
      if (els.tabInvitesBtn) {
        els.tabInvitesBtn.textContent = pendingCount > 0 ? `Invites & Applications (${pendingCount} pending)` : "Invites & Applications";
      }
      if (els.subtabAppsBtn) els.subtabAppsBtn.textContent = `Applications (${cachedApps.length})`;
      if (els.subtabInvitedBtn) els.subtabInvitedBtn.textContent = `Invited Phone Numbers (${cachedInvites.length})`;
      renderApplications();
      renderInvites();
    } catch {
      // Ignore offline
    }
  }

  function renderApplications() {
    if (!els.applicationsTbody) return;
    const locQ = (els.appLocationFilter ? els.appLocationFilter.value : "").trim().toLowerCase();
    const stFilter = els.appStatusFilter ? els.appStatusFilter.value : "all";
    const pendingCount = cachedApps.filter((a) => a.status === "pending").length;
    const waitlistedCount = cachedApps.filter((a) => a.status === "waitlisted").length;
    const approvedCount = cachedApps.filter((a) => a.status === "approved").length;
    if (els.appSummaryLabel) {
      els.appSummaryLabel.textContent = `Pending: ${pendingCount} · Waitlisted: ${waitlistedCount} · Approved: ${approvedCount}`;
    }

    const filtered = cachedApps.filter((a) => {
      const locOk = !locQ || `${a.location} ${a.address} ${a.name}`.toLowerCase().includes(locQ);
      const stOk = stFilter === "all" || a.status === stFilter;
      return locOk && stOk;
    });

    if (filtered.length === 0) {
      els.applicationsTbody.innerHTML = `<tr><td colspan="9" style="text-align:center; color: var(--ink-muted); padding: 1.25rem;">No applications match this filter.</td></tr>`;
      return;
    }

    els.applicationsTbody.innerHTML = filtered
      .map((a) => {
        const appliedDate = a.applied_at ? new Date(a.applied_at).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" }) : "—";
        const badgeColor =
          a.status === "approved"
            ? "var(--sage)"
            : a.status === "waitlisted"
            ? "var(--ochre)"
            : a.status === "rejected"
            ? "var(--danger)"
            : "var(--ink-primary)";
        return `
          <tr>
            <td class="mono"><strong>${escapeAttr(a.appCode || `APP-${a.id}`)}</strong></td>
            <td style="font-size: 0.8rem; color: var(--ink-muted);">${escapeAttr(appliedDate)}</td>
            <td><strong>${escapeAttr(a.name)}</strong></td>
            <td class="mono">${escapeAttr(a.phone)}</td>
            <td><strong>${escapeAttr(a.location)}</strong>${a.address ? `<br /><small style="color:var(--ink-muted);">${escapeAttr(a.address)}</small>` : ""}</td>
            <td class="mono">${a.family_size}</td>
            <td style="font-size: 0.82rem; color: var(--ink-secondary);">${escapeAttr(a.notes || "—")}</td>
            <td style="font-weight: 700; color: ${badgeColor}; text-transform: capitalize;">${escapeAttr(a.status)}</td>
            <td>
              <div style="display: flex; flex-wrap: wrap; gap: 0.3rem;">
                ${a.status !== "approved" ? `<button type="button" class="btn btn-primary btn-sm" data-app-action="approve" data-app-id="${a.id}">Approve &amp; Invite</button>` : ""}
                ${a.status !== "waitlisted" && a.status !== "approved" ? `<button type="button" class="btn btn-secondary btn-sm" data-app-action="waitlist" data-app-id="${a.id}">Waitlist</button>` : ""}
                ${a.status !== "rejected" && a.status !== "approved" ? `<button type="button" class="btn btn-danger-outline btn-sm" data-app-action="reject" data-app-id="${a.id}">Reject</button>` : ""}
                <button type="button" class="btn btn-danger-outline btn-sm" data-app-del="${a.id}" title="Delete application">✕</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function renderInvites() {
    if (!els.invitesTbody) return;
    if (cachedInvites.length === 0) {
      els.invitesTbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color: var(--ink-muted); padding: 1.25rem;">No invited phone numbers yet. Add one above or approve an application.</td></tr>`;
      return;
    }
    els.invitesTbody.innerHTML = cachedInvites
      .map((inv, idx) => {
        const dt = inv.invited_at ? new Date(inv.invited_at).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" }) : "—";
        return `
          <tr>
            <td class="mono">${idx + 1}</td>
            <td class="mono"><strong>${escapeAttr(inv.phone)}</strong></td>
            <td>${escapeAttr(inv.name || "—")}</td>
            <td>${escapeAttr(inv.location || "—")}</td>
            <td style="font-size: 0.82rem; color: var(--ink-secondary);">${escapeAttr(inv.note || "—")}</td>
            <td style="font-size: 0.8rem; color: var(--ink-muted);">${escapeAttr(dt)}</td>
            <td>
              <button type="button" class="btn btn-danger-outline btn-sm" data-inv-del="${inv.id}" title="Revoke invite">Revoke</button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  renderTable();
  initFromServer();
  loadMasterList();
  loadInvitesAndApps();
  bindEvents();
})();
