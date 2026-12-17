(() => {
  let products = [];
  let activeCategory = "all";
  let searchQuery = "";
  const quantities = {};
  const customProducts = [];

  const els = {
    tabAll: document.getElementById("s-tab-all"),
    tabs: document.getElementById("s-category-tabs"),
    search: document.getElementById("s-search"),
    categoriesContainer: document.getElementById("s-categories-container"),
    customName: document.getElementById("s-custom-name"),
    customQty: document.getElementById("s-custom-qty"),
    addCustomBtn: document.getElementById("s-add-custom-btn"),
    customError: document.getElementById("s-custom-error"),
    customList: document.getElementById("s-custom-list"),
    autofillBtn: document.getElementById("s-autofill-btn"),
    autofillSize: document.getElementById("s-autofill-size"),
    clearBtn: document.getElementById("s-clear-btn"),
    topCount: document.getElementById("top-selected-count"),
    barCount: document.getElementById("s-bar-count"),
    barWeight: document.getElementById("s-bar-weight"),
    name: document.getElementById("s-name"),
    phone: document.getElementById("s-phone"),
    address: document.getElementById("s-address"),
    location: document.getElementById("s-location"),
    familySize: document.getElementById("s-family-size"),
    grocer: document.getElementById("s-grocer"),
    expense: document.getElementById("s-expense"),
    notes: document.getElementById("s-notes"),
    existingBanner: document.getElementById("s-existing-banner"),
    checkInviteBtn: document.getElementById("s-check-invite-btn"),
    step2Card: document.getElementById("s-step2-card"),
    step3Summary: document.getElementById("survey-summary"),
    applyBox: document.getElementById("s-apply-box"),
    applyBtn: document.getElementById("s-apply-btn"),
    applyStatus: document.getElementById("s-apply-status"),
    plName: document.getElementById("s-pl-name"),
    plMeta: document.getElementById("s-pl-meta"),
    plSize: document.getElementById("s-pl-size"),
    plTableWrap: document.getElementById("s-pl-table-wrap"),
    plTbody: document.getElementById("s-pl-tbody"),
    plTfoot: document.getElementById("s-pl-tfoot"),
    plEmpty: document.getElementById("s-pl-empty"),
    submitDbBtn: document.getElementById("s-submit-db-btn"),
    printBtn: document.getElementById("s-print-btn"),
    statusMsg: document.getElementById("s-status-msg")
  };

  function loadProducts() {
    products = VGroStore.getCatalog().filter((p) => p.includeInSurvey !== false);
    els.tabAll.textContent = `All (${products.length})`;
  }

  function formatWeight(kg) {
    const r = Math.round(kg * 1000) / 1000;
    if (r > 0 && r < 1) return `${Math.round(r * 1000)} g`;
    return `${Number.isInteger(r) ? r : r.toFixed(2).replace(/\.?0+$/, "")} kg`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function makeCustomId(name) {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return slug ? `custom-${slug}` : `custom-${Date.now()}`;
  }

  function getAllSelectedItems() {
    const catalogSelected = products
      .map((p) => {
        const qty = Number(quantities[p.id] || 0);
        return qty > 0 ? { p, qty } : null;
      })
      .filter(Boolean);

    const customSelected = customProducts
      .filter((cp) => Number(cp.qty) > 0)
      .map((cp) => ({
        p: {
          id: cp.id,
          name: cp.name,
          category: "Custom / Requested",
          isCustom: true
        },
        qty: Number(cp.qty)
      }));

    return [...catalogSelected, ...customSelected];
  }

  function renderCustomProducts() {
    if (!els.customList) return;
    if (customProducts.length === 0) {
      els.customList.hidden = true;
      els.customList.innerHTML = "";
      return;
    }

    els.customList.hidden = false;
    const rowsHtml = customProducts
      .map((cp, idx) => {
        const qty = Number(cp.qty || 0);
        const safeName = escapeHtml(cp.name);
        return `
          <tr class="${qty > 0 ? "is-selected" : ""}">
            <td class="mono" style="width: 48px;">${idx + 1}</td>
            <td><strong>${safeName}</strong></td>
            <td class="num" style="width: 430px;">
              <div style="display: inline-flex; align-items: center; justify-content: flex-end; gap: 0.35rem; flex-wrap: nowrap;">
                <button type="button" class="qty-preset-btn" data-custom-add="-0.5" data-id="${escapeHtml(cp.id)}" aria-label="Subtract 500g for ${safeName}">-500g</button>
                <button type="button" class="qty-btn" data-custom-step="dec" data-id="${escapeHtml(cp.id)}" aria-label="Decrease 50g for ${safeName}">−</button>
                <input
                  type="number"
                  class="survey-qty-input custom-qty-input"
                  min="0"
                  step="0.05"
                  value="${qty}"
                  placeholder="0"
                  data-id="${escapeHtml(cp.id)}"
                  aria-label="Monthly required quantity in kg for ${safeName}"
                />
                <button type="button" class="qty-btn" data-custom-step="inc" data-id="${escapeHtml(cp.id)}" aria-label="Increase 50g for ${safeName}">+</button>
                <button type="button" class="qty-preset-btn" data-custom-add="0.5" data-id="${escapeHtml(cp.id)}" aria-label="Add 500g for ${safeName}">+500g</button>
                <button type="button" class="qty-preset-btn" data-custom-add="1" data-id="${escapeHtml(cp.id)}" aria-label="Add 1kg for ${safeName}">+1kg</button>
                <span class="qty-chosen-label" style="min-width: 58px; text-align: left; font-weight: 700; color: ${qty > 0 ? "var(--sage)" : "var(--ink-muted)"};">
                  ${qty > 0 ? formatWeight(qty) : "—"}
                </span>
                <button type="button" class="btn btn-ghost btn-sm" data-remove-custom="${escapeHtml(cp.id)}" aria-label="Remove ${safeName}" style="padding: 0.25rem 0.5rem;">Remove</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    els.customList.innerHTML = `
      <div class="survey-table-wrap">
        <table class="survey-table" aria-label="Added new products">
          <thead>
            <tr>
              <th style="width: 48px;">#</th>
              <th>Added Product</th>
              <th class="num" style="width: 430px;">Monthly Required Qty (kg)</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  }

  function addCustomProduct(silent = false) {
    if (!els.customName || !els.customQty) return false;
    const name = els.customName.value.trim();
    const rawQty = parseFloat(els.customQty.value);
    const qty = Number.isNaN(rawQty) || rawQty <= 0 ? 0 : Math.round(rawQty * 100) / 100;

    if (!name || qty <= 0) {
      if (!silent && els.customError) {
        els.customError.hidden = false;
        els.customError.textContent = !name
          ? "Please enter a product name."
          : "Please enter a quantity greater than 0 kg.";
      }
      return false;
    }

    if (els.customError) els.customError.hidden = true;

    const id = makeCustomId(name);
    const existing = customProducts.find(
      (cp) => cp.id === id || cp.name.toLowerCase() === name.toLowerCase()
    );
    if (existing) {
      existing.qty = Math.round((Number(existing.qty || 0) + qty) * 100) / 100;
    } else {
      customProducts.push({ id, name, qty });
    }

    els.customName.value = "";
    els.customQty.value = "";
    if (!silent) els.customName.focus();
    renderCustomProducts();
    renderSummary();
    return true;
  }

  function commitPendingCustomProduct() {
    if (!els.customName || !els.customQty) return;
    const name = els.customName.value.trim();
    const rawQty = parseFloat(els.customQty.value);
    if (name && !Number.isNaN(rawQty) && rawQty > 0) {
      addCustomProduct(true);
    }
  }

  function getCustomer() {
    return {
      name: els.name.value.trim(),
      phone: els.phone.value.trim(),
      address: els.address.value.trim(),
      location: els.location.value.trim(),
      familySize: Math.max(1, Math.min(20, Number(els.familySize.value) || 4)),
      currentGrocer: els.grocer ? els.grocer.value.trim() : "",
      avgMonthlyExpense: els.expense ? Math.max(0, Number(els.expense.value) || 0) : 0,
      notes: els.notes.value.trim()
    };
  }

  function renderCustomerBanner() {
    const c = getCustomer();
    els.autofillSize.textContent = String(c.familySize);
    els.plName.textContent = c.name || "Guest Family (Enter your details above)";
    const parts = [
      c.address,
      c.location,
      c.phone ? `Ph: ${c.phone}` : "",
      c.currentGrocer ? `Current Grocer: ${c.currentGrocer}` : "",
      c.avgMonthlyExpense > 0 ? `Avg. Monthly Spend: ₹${c.avgMonthlyExpense.toLocaleString("en-IN")}` : ""
    ].filter(Boolean);
    els.plMeta.textContent = parts.length ? parts.join(" · ") : "Address, Location & Phone will appear here.";
    els.plSize.textContent = `Family: ${c.familySize} ${c.familySize === 1 ? "person" : "people"}`;
  }

  function getKannadaName(p) {
    if (!p) return "";
    return p.nameKn || (typeof KANNADA_PRODUCT_NAMES !== "undefined" && KANNADA_PRODUCT_NAMES[p.id]) || "";
  }

  function getKannadaCategory(catKey) {
    return (typeof KANNADA_CATEGORY_LABELS !== "undefined" && KANNADA_CATEGORY_LABELS[catKey]) || "";
  }

  function renderSurveyTable() {
    const q = searchQuery.trim().toLowerCase();
    const categoriesToShow =
      activeCategory === "all" ? Object.keys(CATEGORY_LABELS) : [activeCategory];

    const blocksHtml = categoriesToShow
      .map((catKey) => {
        const list = products.filter((p) => {
          const catOk = p.category === catKey;
          const kn = getKannadaName(p);
          const qOk = !q || p.name.toLowerCase().includes(q) || kn.toLowerCase().includes(q);
          return catOk && qOk;
        });

        if (list.length === 0) return "";

        const rowsHtml = list
          .map((p, idx) => {
            const qty = Number(quantities[p.id] || 0);
            const kn = getKannadaName(p);
            return `
              <tr class="${qty > 0 ? "is-selected" : ""}">
                <td class="mono" style="width: 48px;">${idx + 1}</td>
                <td>
                  <strong>${escapeHtml(p.name)}</strong>
                  ${kn ? `<span class="kn-name">${escapeHtml(kn)}</span>` : ""}
                </td>
                <td class="num" style="width: 400px;">
                  <div style="display: inline-flex; align-items: center; justify-content: flex-end; gap: 0.35rem; flex-wrap: nowrap;">
                    <button type="button" class="qty-preset-btn" data-add="-0.5" data-id="${p.id}" aria-label="Subtract 500g for ${p.name}">-500g</button>
                    <button type="button" class="qty-btn" data-step="dec" data-id="${p.id}" aria-label="Decrease 50g for ${p.name}">−</button>
                    <input
                      type="number"
                      class="survey-qty-input"
                      min="0"
                      step="0.05"
                      value="${qty}"
                      placeholder="0"
                      data-id="${p.id}"
                      aria-label="Monthly required quantity in kg for ${p.name}"
                    />
                    <button type="button" class="qty-btn" data-step="inc" data-id="${p.id}" aria-label="Increase 50g for ${p.name}">+</button>
                    <button type="button" class="qty-preset-btn" data-add="0.5" data-id="${p.id}" aria-label="Add 500g for ${p.name}">+500g</button>
                    <button type="button" class="qty-preset-btn" data-add="1" data-id="${p.id}" aria-label="Add 1kg for ${p.name}">+1kg</button>
                    <span class="qty-chosen-label" style="min-width: 58px; text-align: left; font-weight: 700; color: ${qty > 0 ? "var(--sage)" : "var(--ink-muted)"};">
                      ${qty > 0 ? formatWeight(qty) : "—"}
                    </span>
                  </div>
                </td>
              </tr>
            `;
          })
          .join("");

        const knCat = getKannadaCategory(catKey);
        return `
          <div class="ration-category-block">
            <div class="ration-category-title">
              <span>${CATEGORY_LABELS[catKey] || catKey}${knCat ? ` · ${escapeHtml(knCat)}` : ""}</span>
              <span class="ration-category-count">${list.length} items</span>
            </div>
            <div class="survey-table-wrap" style="border: none; border-radius: 0;">
              <table class="survey-table" aria-label="${CATEGORY_LABELS[catKey] || catKey}">
                <thead>
                  <tr>
                    <th style="width: 48px;">#</th>
                    <th>Product Name</th>
                    <th class="num" style="width: 400px;">Monthly Required Qty (kg)</th>
                  </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
              </table>
            </div>
          </div>
        `;
      })
      .filter(Boolean)
      .join("");

    els.categoriesContainer.innerHTML =
      blocksHtml || `<div class="empty-state"><p><strong>No products matched your search.</strong></p></div>`;
  }

  function renderSummary() {
    const selected = getAllSelectedItems();

    const totalWeight = selected.reduce((s, e) => s + e.qty, 0);

    els.topCount.textContent = String(selected.length);
    els.barCount.textContent = String(selected.length);
    els.barWeight.textContent = formatWeight(totalWeight);

    if (selected.length === 0) {
      els.plTableWrap.hidden = true;
      els.plEmpty.hidden = false;
      if (els.submitDbBtn) els.submitDbBtn.disabled = true;
      if (els.printBtn) els.printBtn.disabled = true;
      return;
    }

    els.plTableWrap.hidden = false;
    els.plEmpty.hidden = true;
    if (els.submitDbBtn) els.submitDbBtn.disabled = false;
    if (els.printBtn) els.printBtn.disabled = false;

    els.plTbody.innerHTML = selected
      .map(
        (e, i) => {
          const kn = getKannadaName(e.p);
          return `
        <tr>
          <td class="mono">${i + 1}</td>
          <td>
            <strong>${escapeHtml(e.p.name)}</strong>
            ${kn ? `<span class="kn-name">${escapeHtml(kn)}</span>` : ""}
          </td>
          <td style="color: var(--ink-muted); font-size: 0.82rem;">${escapeHtml(CATEGORY_LABELS[e.p.category] || e.p.category)}</td>
          <td class="num"><strong>${formatWeight(e.qty)}</strong></td>
        </tr>
      `;
        }
      )
      .join("");

    els.plTfoot.innerHTML = `
      <tr>
        <td colspan="3"><strong>TOTAL (${selected.length} products)</strong></td>
        <td class="num" style="color: var(--sage); font-size: 1.05rem;">${formatWeight(totalWeight)}</td>
      </tr>
    `;
  }

  let lastLoadedPhone = "";
  let isPhoneInvited = false;

  function normalizePhone(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    return digits.length > 10 ? digits.slice(-10) : digits;
  }

  function setSurveyUnlocked(unlocked) {
    isPhoneInvited = Boolean(unlocked);
    if (els.step2Card) els.step2Card.hidden = !unlocked;
    if (els.step3Summary) els.step3Summary.hidden = !unlocked;
  }

  async function lookupExistingByPhone(force = false) {
    const rawPhone = els.phone ? els.phone.value.trim() : "";
    const norm = normalizePhone(rawPhone);
    if (norm.length < 7) {
      lastLoadedPhone = "";
      setSurveyUnlocked(false);
      if (els.existingBanner) els.existingBanner.hidden = true;
      if (els.applyBox) els.applyBox.hidden = true;
      return;
    }
    if (!force && norm === lastLoadedPhone) return;

    try {
      const [invRes, subRes] = await Promise.all([
        fetch(`/api/invites?phone=${encodeURIComponent(rawPhone)}`, { cache: "no-store" }),
        fetch(`/api/submissions?phone=${encodeURIComponent(rawPhone)}`, { cache: "no-store" })
      ]);
      const invData = invRes.ok ? await invRes.json() : { invited: false };
      const subData = subRes.ok ? await subRes.json() : { found: false };

      lastLoadedPhone = norm;

      if (subData.found && subData.submission) {
        setSurveyUnlocked(true);
        if (els.applyBox) els.applyBox.hidden = true;

        const sub = subData.submission;
        if (els.name) els.name.value = sub.name || "";
        if (els.address) els.address.value = sub.address || "";
        if (els.location) els.location.value = sub.location || "";
        if (els.familySize) els.familySize.value = sub.familySize || 4;
        if (els.grocer) els.grocer.value = sub.currentGrocer || "";
        if (els.expense) els.expense.value = sub.avgMonthlyExpense > 0 ? sub.avgMonthlyExpense : "";
        if (els.notes) els.notes.value = sub.notes || "";

        Object.keys(quantities).forEach((k) => delete quantities[k]);
        customProducts.length = 0;

        (sub.items || []).forEach((it) => {
          const inCatalog = products.some((p) => p.id === it.id);
          if (inCatalog && it.category !== "Custom / Requested") {
            quantities[it.id] = Number(it.qtyKg || 0);
          } else {
            customProducts.push({ id: it.id, name: it.name, qty: Number(it.qtyKg || 0) });
          }
        });

        renderCustomerBanner();
        renderSurveyTable();
        renderCustomProducts();
        renderSummary();

        if (els.existingBanner) {
          els.existingBanner.hidden = false;
          els.existingBanner.innerHTML = `<strong>✓ Invited Member · Existing submission found (Form ID: <span class="mono">${escapeHtml(sub.formId)}</span>)!</strong> Your previous entries for <strong>${escapeHtml(sub.name)}</strong> have been loaded. Edit anything below and click <strong>Submit Form</strong> to update.`;
        }
        return;
      }

      if (invData.invited) {
        setSurveyUnlocked(true);
        if (els.applyBox) els.applyBox.hidden = true;
        if (invData.invite) {
          if (els.name && !els.name.value.trim() && invData.invite.name) els.name.value = invData.invite.name;
          if (els.location && !els.location.value.trim() && invData.invite.location) els.location.value = invData.invite.location;
          renderCustomerBanner();
        }
        if (els.existingBanner) {
          els.existingBanner.hidden = false;
          els.existingBanner.innerHTML = `<strong>✓ Invited Phone Verified!</strong> You can fill out your monthly requirement quantities below and click <strong>Submit Form</strong>.`;
        }
        return;
      }

      setSurveyUnlocked(false);
      if (els.existingBanner) els.existingBanner.hidden = true;
      if (els.applyBox) els.applyBox.hidden = false;
      if (els.applyStatus) {
        if (invData.application) {
          els.applyStatus.hidden = false;
          els.applyStatus.style.color = "var(--sage-dark)";
          els.applyStatus.textContent = `Application ${invData.application.appCode} is currently "${invData.application.status}".`;
        } else {
          els.applyStatus.hidden = true;
        }
      }
    } catch {
      // Ignore lookup failures offline
    }
  }

  function bindEvents() {
    [els.name, els.phone, els.address, els.location, els.familySize, els.grocer, els.expense, els.notes].forEach((el) => {
      if (el) el.addEventListener("input", renderCustomerBanner);
    });

    if (els.phone) {
      els.phone.addEventListener("blur", () => lookupExistingByPhone(false));
      els.phone.addEventListener("change", () => lookupExistingByPhone(false));
    }

    if (els.checkInviteBtn) {
      els.checkInviteBtn.addEventListener("click", () => {
        const rawPhone = els.phone ? els.phone.value.trim() : "";
        if (normalizePhone(rawPhone).length < 7) {
          if (els.phone) els.phone.focus();
          return;
        }
        lookupExistingByPhone(true);
      });
    }

    if (els.applyBtn) {
      els.applyBtn.addEventListener("click", async () => {
        const c = getCustomer();
        if (!c.name || normalizePhone(c.phone).length < 7 || !c.location) {
          if (els.applyStatus) {
            els.applyStatus.hidden = false;
            els.applyStatus.style.color = "var(--danger)";
            els.applyStatus.textContent = "Please fill in your Name, Phone Number, and Location above first.";
          }
          els.name.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
        els.applyBtn.disabled = true;
        els.applyBtn.textContent = "Applying...";
        try {
          const res = await fetch("/api/applications", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(c)
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Application failed");
          if (data.alreadyInvited) {
            lastLoadedPhone = "";
            await lookupExistingByPhone();
            return;
          }
          if (els.applyStatus) {
            els.applyStatus.hidden = false;
            els.applyStatus.style.color = "var(--sage-dark)";
            els.applyStatus.textContent = `Application ${data.appCode} received (${data.status})! We'll invite you once your neighborhood slot opens.`;
          }
        } catch (err) {
          if (els.applyStatus) {
            els.applyStatus.hidden = false;
            els.applyStatus.style.color = "var(--danger)";
            els.applyStatus.textContent = err.message;
          }
        } finally {
          els.applyBtn.disabled = false;
          els.applyBtn.textContent = "Apply for Invite";
        }
      });
    }

    els.tabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab-btn");
      if (!btn) return;
      activeCategory = btn.dataset.category;
      els.tabs.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderSurveyTable();
    });

    els.search.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderSurveyTable();
    });

    els.categoriesContainer.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-step], button[data-add]");
      if (!btn) return;
      const id = btn.dataset.id;
      const cur = Number(quantities[id] || 0);
      const delta = btn.dataset.add ? Number(btn.dataset.add) : (btn.dataset.step === "inc" ? 0.05 : -0.05);
      const next = cur + delta;
      const val = Math.max(0, Math.round(next * 100) / 100);
      if (val <= 0) delete quantities[id];
      else quantities[id] = val;

      const tr = btn.closest("tr");
      if (tr) {
        tr.classList.toggle("is-selected", val > 0);
        const input = tr.querySelector(".survey-qty-input");
        if (input) input.value = val;
        const label = tr.querySelector(".qty-chosen-label");
        if (label) {
          label.textContent = val > 0 ? formatWeight(val) : "—";
          label.style.color = val > 0 ? "var(--sage)" : "var(--ink-muted)";
        }
      }
      renderSummary();
    });

    els.categoriesContainer.addEventListener("input", (e) => {
      const input = e.target.closest(".survey-qty-input");
      if (!input) return;
      const raw = parseFloat(input.value);
      const val = Number.isNaN(raw) || raw <= 0 ? 0 : Math.round(raw * 100) / 100;
      if (val <= 0) delete quantities[input.dataset.id];
      else quantities[input.dataset.id] = val;

      const tr = input.closest("tr");
      if (tr) {
        tr.classList.toggle("is-selected", val > 0);
        const label = tr.querySelector(".qty-chosen-label");
        if (label) {
          label.textContent = val > 0 ? formatWeight(val) : "—";
          label.style.color = val > 0 ? "var(--sage)" : "var(--ink-muted)";
        }
      }
      renderSummary();
    });

    els.autofillBtn.addEventListener("click", () => {
      const size = getCustomer().familySize;
      const scale = size / 4;
      products.forEach((p) => {
        const val = Math.round((p.defaultQty4 * scale) / 0.05) * 0.05;
        const clean = Math.round(val * 100) / 100;
        if (clean >= 0.05) quantities[p.id] = clean;
      });
      renderSurveyTable();
      renderSummary();
    });

    if (els.addCustomBtn) {
      els.addCustomBtn.addEventListener("click", () => addCustomProduct(false));
    }

    [els.customName, els.customQty].forEach((input) => {
      if (!input) return;
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          addCustomProduct(false);
        }
      });
    });

    if (els.customList) {
      els.customList.addEventListener("click", (e) => {
        const removeBtn = e.target.closest("button[data-remove-custom]");
        if (removeBtn) {
          const id = removeBtn.dataset.removeCustom;
          const idx = customProducts.findIndex((cp) => cp.id === id);
          if (idx !== -1) customProducts.splice(idx, 1);
          renderCustomProducts();
          renderSummary();
          return;
        }

        const stepBtn = e.target.closest("button[data-custom-step], button[data-custom-add]");
        if (!stepBtn) return;
        const id = stepBtn.dataset.id;
        const item = customProducts.find((cp) => cp.id === id);
        if (!item) return;
        const cur = Number(item.qty || 0);
        const delta = stepBtn.dataset.customAdd ? Number(stepBtn.dataset.customAdd) : (stepBtn.dataset.customStep === "inc" ? 0.05 : -0.05);
        const next = cur + delta;
        const val = Math.max(0, Math.round(next * 100) / 100);
        item.qty = val;

        const tr = stepBtn.closest("tr");
        if (tr) {
          tr.classList.toggle("is-selected", val > 0);
          const input = tr.querySelector(".custom-qty-input");
          if (input) input.value = val;
          const label = tr.querySelector(".qty-chosen-label");
          if (label) {
            label.textContent = val > 0 ? formatWeight(val) : "—";
            label.style.color = val > 0 ? "var(--sage)" : "var(--ink-muted)";
          }
        }
        renderSummary();
      });

      els.customList.addEventListener("input", (e) => {
        const input = e.target.closest(".custom-qty-input");
        if (!input) return;
        const item = customProducts.find((cp) => cp.id === input.dataset.id);
        if (!item) return;
        const raw = parseFloat(input.value);
        const val = Number.isNaN(raw) || raw <= 0 ? 0 : Math.round(raw * 100) / 100;
        item.qty = val;

        const tr = input.closest("tr");
        if (tr) {
          tr.classList.toggle("is-selected", val > 0);
          const label = tr.querySelector(".qty-chosen-label");
          if (label) {
            label.textContent = val > 0 ? formatWeight(val) : "—";
            label.style.color = val > 0 ? "var(--sage)" : "var(--ink-muted)";
          }
        }
        renderSummary();
      });
    }

    els.clearBtn.addEventListener("click", () => {
      Object.keys(quantities).forEach((k) => delete quantities[k]);
      customProducts.length = 0;
      if (els.customName) els.customName.value = "";
      if (els.customQty) els.customQty.value = "";
      if (els.customError) els.customError.hidden = true;
      els.statusMsg.hidden = true;
      renderSurveyTable();
      renderCustomProducts();
      renderSummary();
    });

    if (els.submitDbBtn) {
      els.submitDbBtn.addEventListener("click", async () => {
        commitPendingCustomProduct();
        const c = getCustomer();
        if (!c.name || !c.phone || !c.address || !c.location) {
          document.getElementById("survey-form").reportValidity();
          els.name.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }

        const items = getAllSelectedItems().map((e) => ({
          id: e.p.id,
          name: e.p.name,
          category: e.p.category,
          qtyKg: e.qty
        }));

        if (items.length === 0) return;

        els.submitDbBtn.disabled = true;
        els.submitDbBtn.textContent = "Submitting...";
        try {
          const res = await fetch("/api/submissions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...c, items })
          });
          const data = await res.json();
          if (res.status === 403 && data.inviteRequired) {
            isPhoneInvited = false;
            if (els.applyBox) {
              els.applyBox.hidden = false;
              els.applyBox.scrollIntoView({ behavior: "smooth", block: "center" });
            }
            throw new Error(data.error);
          }
          if (!res.ok) throw new Error(data.error || "Submission failed");

          const formId = data.formId || `VGRO-${String(data.submissionId).padStart(4, "0")}`;
          lastLoadedPhone = normalizePhone(c.phone);
          if (els.existingBanner) {
            els.existingBanner.hidden = false;
            els.existingBanner.innerHTML = `<strong>Form ID: <span class="mono">${escapeHtml(formId)}</span></strong> — Linked to <strong>${escapeHtml(c.phone)}</strong>. Submitting again with this phone number updates your existing entry.`;
          }
          els.statusMsg.hidden = false;
          els.statusMsg.innerHTML = data.updated
            ? `<strong>Form Updated! Form ID: <span class="mono">${escapeHtml(formId)}</span></strong> — Thank you, <strong>${escapeHtml(c.name)}</strong>. Your existing submission for this phone number has been updated.`
            : `<strong>Form Submitted! Form ID: <span class="mono">${escapeHtml(formId)}</span></strong> — Thank you, <strong>${escapeHtml(c.name)}</strong>. Your monthly requirements have been saved.`;
          els.statusMsg.scrollIntoView({ behavior: "smooth", block: "nearest" });
        } catch (err) {
          els.statusMsg.hidden = false;
          els.statusMsg.innerHTML = `<span style="color: var(--danger);"><strong>Could not submit:</strong> ${escapeHtml(err.message)}</span>`;
          els.statusMsg.scrollIntoView({ behavior: "smooth", block: "nearest" });
        } finally {
          els.submitDbBtn.disabled = false;
          els.submitDbBtn.textContent = "Submit Form";
        }
      });
    }

    els.printBtn.addEventListener("click", () => window.print());

    window.addEventListener("storage", (e) => {
      if (e.key === VGroStore.KEYS.CATALOG) {
        loadProducts();
        renderSurveyTable();
        renderSummary();
      }
    });
  }

  async function loadProductsFromServer() {
    try {
      const res = await fetch("/api/catalog", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.settings) {
        VGroStore.saveSettings(data.settings);
      }
      if (Array.isArray(data.products)) {
        VGroStore.saveCatalog(data.products);
      }
    } catch {
      // Fallback to localStorage/defaults
    }
  }

  async function init() {
    renderCustomerBanner();
    bindEvents();
    await loadProductsFromServer();
    loadProducts();
    renderSurveyTable();
    renderSummary();
  }

  init();
})();
