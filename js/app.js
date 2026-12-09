(() => {
  let MILL_PRODUCTS = VGroStore.getCatalog();
  let HANDLING_FEE_PER_KG = VGroStore.getSettings().handlingFeePerKg;

  const STORAGE_KEYS = {
    BASKET: "vgro_basket_v2",
    CUSTOMER: "vgro_customer_v2"
  };

  const defaultCustomer = {
    name: "",
    phone: "",
    address: "",
    location: "",
    familySize: 4,
    preference: "Raw Rice + Idli Rice",
    currentGrocer: "",
    avgMonthlyExpense: "",
    notes: ""
  };

  const state = {
    category: "all",
    search: "",
    basket: loadFromStorage(STORAGE_KEYS.BASKET, {}),
    customer: { ...defaultCustomer, ...loadFromStorage(STORAGE_KEYS.CUSTOMER, {}) }
  };

  const els = {
    // Customer fields
    rationForm: document.getElementById("monthly-ration-form"),
    custName: document.getElementById("cust-name"),
    custPhone: document.getElementById("cust-phone"),
    custAddress: document.getElementById("cust-address"),
    custLocation: document.getElementById("cust-location"),
    custFamilySize: document.getElementById("cust-family-size"),
    custPreference: document.getElementById("cust-preference"),
    custGrocer: document.getElementById("cust-grocer"),
    custExpense: document.getElementById("cust-expense"),
    custNotes: document.getElementById("cust-notes"),

    // Checklist & toolbar
    categoryTabs: document.getElementById("category-tabs"),
    searchInput: document.getElementById("catalog-search"),
    checklistContainer: document.getElementById("ration-checklist-container"),
    autofillBtn: document.getElementById("autofill-ration-btn"),
    autofillSizeLabel: document.getElementById("autofill-size-label"),
    clearRationBtn: document.getElementById("clear-ration-btn"),
    barItemCount: document.getElementById("bar-item-count"),
    barTotalKg: document.getElementById("bar-total-kg"),
    barTotalPrice: document.getElementById("bar-total-price"),

    // On-screen Price List
    priceListSection: document.getElementById("price-list-section"),
    plCustName: document.getElementById("pl-cust-name"),
    plCustMeta: document.getElementById("pl-cust-meta"),
    plFamilySize: document.getElementById("pl-family-size"),
    plPref: document.getElementById("pl-pref"),
    plNotesBar: document.getElementById("pricelist-notes-bar"),
    plTableWrap: document.getElementById("pricelist-table-wrap"),
    plHandlingTh: document.getElementById("pl-handling-th"),
    plTbody: document.getElementById("pricelist-tbody"),
    plTfoot: document.getElementById("pricelist-tfoot"),
    plEmptyState: document.getElementById("pricelist-empty-state"),
    printBtn: document.getElementById("print-pricelist-btn"),
    copyWhatsappBtn: document.getElementById("copy-whatsapp-btn"),
    sendWhatsappBtn: document.getElementById("send-whatsapp-btn"),
    confirmInlineBtn: document.getElementById("confirm-inline-order-btn"),
    inlineConfirmation: document.getElementById("inline-order-confirmation"),

    // Drawer & Calculator
    basketCount: document.getElementById("basket-count"),
    openBasketBtn: document.getElementById("open-basket-btn"),
    closeBasketBtn: document.getElementById("close-basket-btn"),
    basketDrawer: document.getElementById("basket-drawer"),
    basketBackdrop: document.getElementById("basket-backdrop"),
    basketItems: document.getElementById("basket-items"),
    receiptWeight: document.getElementById("receipt-weight"),
    receiptMill: document.getElementById("receipt-mill"),
    receiptHandling: document.getElementById("receipt-handling"),
    receiptSavings: document.getElementById("receipt-savings"),
    receiptTotal: document.getElementById("receipt-total"),
    confirmOrderBtn: document.getElementById("confirm-order-btn"),
    orderConfirmation: document.getElementById("order-confirmation"),

    familySizeRange: document.getElementById("family-size-range"),
    familySizeDisplay: document.getElementById("family-size-display"),
    monthlyKgRange: document.getElementById("monthly-kg-range"),
    monthlyKgDisplay: document.getElementById("monthly-kg-display"),
    calcRetail: document.getElementById("calc-retail"),
    calcMill: document.getElementById("calc-mill"),
    calcHandling: document.getElementById("calc-handling"),
    calcTotal: document.getElementById("calc-total"),
    calcAnnualSavings: document.getElementById("calc-annual-savings")
  };

  function loadFromStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveToStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  function formatMoney(amount) {
    const rounded = Math.round(amount * 100) / 100;
    return `₹${rounded.toLocaleString("en-IN", {
      minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
      maximumFractionDigits: 2
    })}`;
  }

  function formatWeight(kg) {
    const rounded = Math.round(kg * 100) / 100;
    if (rounded > 0 && rounded < 1) {
      return `${Math.round(rounded * 1000)} g`;
    }
    return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(2).replace(/\.?0+$/, "")} kg`;
  }

  function roundToStep(value, step) {
    const snapped = Math.round(value / step) * step;
    return Math.max(0, Math.round(snapped * 100) / 100);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getSelectedEntries() {
    return MILL_PRODUCTS.map((product) => {
      const qtyKg = Number(state.basket[product.id] || 0);
      if (qtyKg <= 0) return null;

      const millCost = product.millPricePerKg * qtyKg;
      const handlingCost = HANDLING_FEE_PER_KG * qtyKg;
      const lineTotal = millCost + handlingCost;
      const retailCost = product.retailPricePerKg * qtyKg;
      const savings = Math.max(0, retailCost - lineTotal);

      return {
        product,
        qtyKg,
        millCost,
        handlingCost,
        lineTotal,
        retailCost,
        savings
      };
    }).filter(Boolean);
  }

  function syncCustomerInputs() {
    els.custName.value = state.customer.name;
    els.custPhone.value = state.customer.phone;
    els.custAddress.value = state.customer.address;
    els.custLocation.value = state.customer.location;
    els.custFamilySize.value = state.customer.familySize;
    els.custPreference.value = state.customer.preference;
    if (els.custGrocer) els.custGrocer.value = state.customer.currentGrocer || "";
    if (els.custExpense) els.custExpense.value = state.customer.avgMonthlyExpense || "";
    els.custNotes.value = state.customer.notes;
    els.autofillSizeLabel.textContent = String(state.customer.familySize);
  }

  function readCustomerInputs() {
    state.customer = {
      name: els.custName.value.trim(),
      phone: els.custPhone.value.trim(),
      address: els.custAddress.value.trim(),
      location: els.custLocation.value.trim(),
      familySize: Math.max(1, Math.min(20, Number(els.custFamilySize.value) || 4)),
      preference: els.custPreference.value,
      currentGrocer: els.custGrocer ? els.custGrocer.value.trim() : "",
      avgMonthlyExpense: els.custExpense ? els.custExpense.value.trim() : "",
      notes: els.custNotes.value.trim()
    };
    els.autofillSizeLabel.textContent = String(state.customer.familySize);
    saveToStorage(STORAGE_KEYS.CUSTOMER, state.customer);
    renderCustomerBanner();
  }

  function renderCustomerBanner() {
    const c = state.customer;
    els.plCustName.textContent = c.name || "Guest Family (Enter your name above)";

    const metaParts = [];
    if (c.address) metaParts.push(c.address);
    if (c.location) metaParts.push(c.location);
    if (c.phone) metaParts.push(`Ph: ${c.phone}`);
    if (c.currentGrocer) metaParts.push(`Current Grocer: ${c.currentGrocer}`);
    if (c.avgMonthlyExpense) metaParts.push(`Avg. Spend: ₹${Number(c.avgMonthlyExpense).toLocaleString("en-IN")}/mo`);

    els.plCustMeta.textContent =
      metaParts.length > 0
        ? metaParts.join(" · ")
        : "Enter your address, location, and phone number in Section 1 above.";

    els.plFamilySize.textContent = `Family: ${c.familySize} ${c.familySize === 1 ? "person" : "people"}`;
    els.plPref.textContent = c.preference;

    if (c.notes) {
      els.plNotesBar.hidden = false;
      els.plNotesBar.innerHTML = `<strong>Packing / Delivery Note:</strong> ${escapeHtml(c.notes)}`;
    } else {
      els.plNotesBar.hidden = true;
    }
  }

  function renderChecklist() {
    const query = state.search.trim().toLowerCase();
    const categoriesToRender =
      state.category === "all" ? Object.keys(CATEGORY_LABELS) : [state.category];

    const blocksHtml = categoriesToRender
      .map((catKey) => {
        const items = MILL_PRODUCTS.filter((p) => {
          const matchesCat = p.category === catKey;
          const matchesQuery =
            !query ||
            p.name.toLowerCase().includes(query) ||
            p.millName.toLowerCase().includes(query);
          return matchesCat && matchesQuery;
        });

        if (items.length === 0) return "";

        const rowsHtml = items
          .map((item) => {
            const qtyKg = Number(state.basket[item.id] || 0);
            const hasPrice = Number(item.millPricePerKg) > 0;
            const networkPerKg = hasPrice ? item.millPricePerKg + HANDLING_FEE_PER_KG : 0;
            const lineTotal = qtyKg * networkPerKg;

            return `
              <div class="ration-row ${qtyKg > 0 ? "is-selected" : ""}" data-id="${item.id}">
                <div>
                  <div class="ration-row__name">${item.name}</div>
                  <div class="ration-row__meta">${item.millName} · Recommended (4 ppl): ${formatWeight(item.defaultQty4)}/mo</div>
                </div>
                <div class="ration-row__pricing">
                  ${hasPrice
                    ? `Mill <strong>${formatMoney(item.millPricePerKg)}</strong>/kg<br /><span>+ ₹${HANDLING_FEE_PER_KG} handling</span>`
                    : `<span style="color: var(--ochre); font-weight: 600;">Price TBD (Set in Admin)</span>`
                  }
                </div>
                <div class="ration-row__qty">
                  <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}" aria-label="Decrease ${item.name}">−</button>
                  <input
                    type="number"
                    class="qty-input"
                    min="0"
                    step="${item.stepKg}"
                    value="${qtyKg}"
                    data-id="${item.id}"
                    aria-label="Quantity in kg for ${item.name}"
                  />
                  <span class="qty-unit">kg</span>
                  <button type="button" class="qty-btn" data-action="inc" data-id="${item.id}" aria-label="Increase ${item.name}">+</button>
                </div>
                <div class="ration-row__subtotal">
                  ${formatMoney(lineTotal)}
                  <small>${qtyKg > 0 ? formatWeight(qtyKg) : "Not added"}</small>
                </div>
              </div>
            `;
          })
          .join("");

        return `
          <div class="ration-category-block">
            <div class="ration-category-title">
              <span>${CATEGORY_LABELS[catKey]}</span>
              <span class="ration-category-count">${items.length} items</span>
            </div>
            <div class="ration-rows">${rowsHtml}</div>
          </div>
        `;
      })
      .filter(Boolean)
      .join("");

    els.checklistContainer.innerHTML =
      blocksHtml ||
      `<div class="empty-state"><p><strong>No dry staples matched "${escapeHtml(state.search)}".</strong></p></div>`;
  }

  function renderPriceListAndSummary() {
    const entries = getSelectedEntries();

    let totalWeight = 0;
    let totalMill = 0;
    let totalHandling = 0;
    let totalPayable = 0;
    let totalRetail = 0;
    let totalSavings = 0;

    entries.forEach((e) => {
      totalWeight += e.qtyKg;
      totalMill += e.millCost;
      totalHandling += e.handlingCost;
      totalPayable += e.lineTotal;
      totalRetail += e.retailCost;
      totalSavings += e.savings;
    });

    // Update Sticky Bar & Header Badge
    els.barItemCount.textContent = `${entries.length} ${entries.length === 1 ? "item" : "items"}`;
    els.barTotalKg.textContent = formatWeight(totalWeight);
    els.barTotalPrice.textContent = formatMoney(totalPayable);
    els.basketCount.textContent = String(entries.length);

    // Update On-Screen Price List Table
    if (entries.length === 0) {
      els.plTableWrap.hidden = true;
      els.plEmptyState.hidden = false;
      els.plTbody.innerHTML = "";
      els.plTfoot.innerHTML = "";
      els.confirmInlineBtn.disabled = true;
      els.printBtn.disabled = true;
      if (els.copyWhatsappBtn) els.copyWhatsappBtn.disabled = true;
      if (els.sendWhatsappBtn) els.sendWhatsappBtn.disabled = true;
    } else {
      els.plTableWrap.hidden = false;
      els.plEmptyState.hidden = true;
      els.confirmInlineBtn.disabled = false;
      els.printBtn.disabled = false;
      if (els.copyWhatsappBtn) els.copyWhatsappBtn.disabled = false;
      if (els.sendWhatsappBtn) els.sendWhatsappBtn.disabled = false;

      els.plTbody.innerHTML = entries
        .map((e, idx) => {
          return `
            <tr>
              <td class="mono">${idx + 1}</td>
              <td>
                <strong>${e.product.name}</strong><br />
                <small style="color: var(--ink-muted);">${e.product.millName}</small>
              </td>
              <td class="num">${formatWeight(e.qtyKg)}</td>
              <td class="num">${formatMoney(e.product.millPricePerKg)}</td>
              <td class="num">${formatMoney(e.millCost)}</td>
              <td class="num">${formatMoney(e.handlingCost)}</td>
              <td class="num"><strong>${formatMoney(e.lineTotal)}</strong></td>
              <td class="num" style="color: var(--sage);">${formatMoney(e.savings)}</td>
            </tr>
          `;
        })
        .join("");

      els.plTfoot.innerHTML = `
        <tr>
          <td colspan="2"><strong>TOTAL BASKET (${entries.length} staples)</strong></td>
          <td class="num">${formatWeight(totalWeight)}</td>
          <td class="num">—</td>
          <td class="num">${formatMoney(totalMill)}</td>
          <td class="num">${formatMoney(totalHandling)}</td>
          <td class="num" style="color: var(--sage); font-size: 1.05rem;">${formatMoney(totalPayable)}</td>
          <td class="num" style="color: var(--sage);">${formatMoney(totalSavings)} saved</td>
        </tr>
      `;
    }

    // Sync Slide-Over Basket Drawer
    renderDrawer(entries, { totalWeight, totalMill, totalHandling, totalPayable, totalSavings });
  }

  function renderDrawer(entries, totals) {
    if (entries.length === 0) {
      els.basketItems.innerHTML = `
        <div class="basket-empty">
          <p><strong>Your family basket is empty.</strong></p>
          <p>Select dry staples in the Monthly Ration Form or click "Auto-Fill" to load recommended quantities.</p>
        </div>
      `;
      els.receiptWeight.textContent = "0 kg";
      els.receiptMill.textContent = "₹0";
      els.receiptHandling.textContent = "₹0";
      els.receiptSavings.textContent = "₹0";
      els.receiptTotal.textContent = "₹0";
      els.confirmOrderBtn.disabled = true;
      return;
    }

    els.confirmOrderBtn.disabled = false;
    els.basketItems.innerHTML = entries
      .map(
        ({ product, qtyKg, millCost, handlingCost }) => `
        <div class="basket-item">
          <div>
            <div class="basket-item__title">${product.name}</div>
            <div class="basket-item__meta">
              ${formatWeight(qtyKg)} · Mill ${formatMoney(millCost)} + Handling ${formatMoney(handlingCost)}
            </div>
          </div>
          <div class="basket-item__controls">
            <button type="button" data-basket-action="dec" data-id="${product.id}" aria-label="Decrease">−</button>
            <span class="mono">${formatWeight(qtyKg)}</span>
            <button type="button" data-basket-action="inc" data-id="${product.id}" aria-label="Increase">+</button>
            <button type="button" class="basket-item__remove" data-basket-action="remove" data-id="${product.id}" aria-label="Remove">✕</button>
          </div>
        </div>
      `
      )
      .join("");

    els.receiptWeight.textContent = formatWeight(totals.totalWeight);
    els.receiptMill.textContent = formatMoney(totals.totalMill);
    els.receiptHandling.textContent = formatMoney(totals.totalHandling);
    els.receiptSavings.textContent = formatMoney(totals.totalSavings);
    els.receiptTotal.textContent = formatMoney(totals.totalPayable);
  }

  function updateCalculator() {
    const familySize = Number(els.familySizeRange.value);
    const monthlyKg = Number(els.monthlyKgRange.value);

    const avgMillPerKg = 95;
    const avgRetailPerKg = 148;

    const millCost = monthlyKg * avgMillPerKg;
    const handlingCost = monthlyKg * HANDLING_FEE_PER_KG;
    const totalCost = millCost + handlingCost;
    const retailCost = monthlyKg * avgRetailPerKg;
    const annualSavings = Math.max(0, (retailCost - totalCost) * 12);

    els.familySizeDisplay.textContent = `${familySize} ${familySize === 1 ? "person" : "people"}`;
    els.monthlyKgDisplay.textContent = `${monthlyKg} kg / month`;
    els.calcRetail.textContent = formatMoney(retailCost);
    els.calcMill.textContent = formatMoney(millCost);
    els.calcHandling.textContent = formatMoney(handlingCost);
    els.calcTotal.textContent = formatMoney(totalCost);
    els.calcAnnualSavings.textContent = `Saves ~${formatMoney(annualSavings)} per year`;
  }

  function setItemQty(id, newQty) {
    const product = MILL_PRODUCTS.find((p) => p.id === id);
    if (!product) return;
    const cleanQty = Math.max(0, Math.round(newQty * 100) / 100);
    if (cleanQty <= 0) {
      delete state.basket[id];
    } else {
      state.basket[id] = cleanQty;
    }
    saveToStorage(STORAGE_KEYS.BASKET, state.basket);
    renderChecklist();
    renderPriceListAndSummary();
  }

  function buildWhatsAppMessage() {
    readCustomerInputs();
    const entries = getSelectedEntries();
    if (entries.length === 0) return "";

    let totalWeight = 0;
    let totalPayable = 0;
    const lines = entries.map((e, i) => {
      totalWeight += e.qtyKg;
      totalPayable += e.lineTotal;
      return `${i + 1}. ${e.product.name} — ${formatWeight(e.qtyKg)} (${formatMoney(e.lineTotal)})`;
    });

    const c = state.customer;
    const header = [
      `*VGro Monthly Ration Requirement*`,
      `Name: ${c.name || "Not specified"}`,
      `Phone: ${c.phone || "Not specified"}`,
      `Address: ${c.address || "Not specified"}`,
      `Location: ${c.location || "Not specified"}`,
      `Family Size: ${c.familySize} people`,
      ...(c.currentGrocer ? [`Current Grocer: ${c.currentGrocer}`] : []),
      ...(c.avgMonthlyExpense ? [`Avg. Monthly Ration Expense: ₹${c.avgMonthlyExpense}`] : []),
      ``,
      `*Monthly Required Quantities:*`,
      ...lines,
      ``,
      `Total Weight: ${formatWeight(totalWeight)}`,
      `Total (Mill + ₹${HANDLING_FEE_PER_KG}/kg handling): *${formatMoney(totalPayable)}*`
    ];
    if (c.notes) header.push(`Notes: ${c.notes}`);
    return header.join("\n");
  }

  function confirmOrder(targetEl) {
    readCustomerInputs();
    if (!state.customer.name || !state.customer.phone || !state.customer.address || !state.customer.location) {
      els.rationForm.reportValidity();
      els.custName.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const entries = getSelectedEntries();
    if (entries.length === 0) return;

    const refId = `VGRO14-${Math.floor(1000 + Math.random() * 9000)}`;
    const totalPayable = entries.reduce((sum, e) => sum + e.lineTotal, 0);
    const totalWeight = entries.reduce((sum, e) => sum + e.qtyKg, 0);

    targetEl.hidden = false;
    targetEl.innerHTML = `
      <strong>Monthly Requirement Recorded (${refId})</strong><br />
      Household: <strong>${escapeHtml(state.customer.name)}</strong> (${state.customer.familySize} people) ·
      ${formatWeight(totalWeight)} total · Estimated basket: <strong>${formatMoney(totalPayable)}</strong>.
    `;
  }

  function openBasket() {
    els.basketDrawer.hidden = false;
    els.basketBackdrop.hidden = false;
    els.openBasketBtn.setAttribute("aria-expanded", "true");
    els.orderConfirmation.hidden = true;
  }

  function closeBasket() {
    els.basketDrawer.hidden = true;
    els.basketBackdrop.hidden = true;
    els.openBasketBtn.setAttribute("aria-expanded", "false");
  }

  function bindEvents() {
    // Customer detail inputs update live
    [
      els.custName,
      els.custPhone,
      els.custAddress,
      els.custLocation,
      els.custFamilySize,
      els.custPreference,
      els.custGrocer,
      els.custExpense,
      els.custNotes
    ].forEach((input) => {
      if (!input) return;
      input.addEventListener("input", readCustomerInputs);
      input.addEventListener("change", readCustomerInputs);
    });

    // Category tabs
    els.categoryTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab-btn");
      if (!btn) return;
      state.category = btn.dataset.category;
      els.categoryTabs.querySelectorAll(".tab-btn").forEach((el) => {
        const active = el === btn;
        el.classList.toggle("is-active", active);
        el.setAttribute("aria-selected", String(active));
      });
      renderChecklist();
    });

    // Search
    els.searchInput.addEventListener("input", (e) => {
      state.search = e.target.value;
      renderChecklist();
    });

    // Checklist + / - buttons
    els.checklistContainer.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const { action, id } = btn.dataset;
      const product = MILL_PRODUCTS.find((p) => p.id === id);
      if (!product) return;

      const current = Number(state.basket[id] || 0);
      const next = action === "inc" ? current + product.stepKg : current - product.stepKg;
      setItemQty(id, next);
    });

    // Direct quantity input
    els.checklistContainer.addEventListener("change", (e) => {
      const input = e.target.closest("input.qty-input");
      if (!input) return;
      const val = parseFloat(input.value);
      setItemQty(input.dataset.id, Number.isNaN(val) ? 0 : val);
    });

    // Auto-fill recommended monthly ration scaled to family size
    els.autofillBtn.addEventListener("click", () => {
      readCustomerInputs();
      const scale = state.customer.familySize / 4;
      const nextBasket = {};
      MILL_PRODUCTS.forEach((p) => {
        if (Number(p.millPricePerKg) <= 0) return;
        const scaled = roundToStep(p.defaultQty4 * scale, p.stepKg);
        if (scaled > 0) nextBasket[p.id] = scaled;
      });
      state.basket = nextBasket;
      saveToStorage(STORAGE_KEYS.BASKET, state.basket);
      renderChecklist();
      renderPriceListAndSummary();
    });

    // Clear all quantities
    els.clearRationBtn.addEventListener("click", () => {
      state.basket = {};
      saveToStorage(STORAGE_KEYS.BASKET, state.basket);
      els.inlineConfirmation.hidden = true;
      renderChecklist();
      renderPriceListAndSummary();
    });

    // Form submit -> scroll to live price list
    els.rationForm.addEventListener("submit", (e) => {
      e.preventDefault();
      readCustomerInputs();
      els.priceListSection.scrollIntoView({ behavior: "smooth" });
    });

    // Print, WhatsApp & Confirm on Price List
    els.printBtn.addEventListener("click", () => window.print());
    if (els.copyWhatsappBtn) {
      els.copyWhatsappBtn.addEventListener("click", async () => {
        const msg = buildWhatsAppMessage();
        if (!msg) return;
        try {
          await navigator.clipboard.writeText(msg);
          els.inlineConfirmation.hidden = false;
          els.inlineConfirmation.innerHTML = `<strong>WhatsApp message copied!</strong> Paste it into your community WhatsApp group or chat.`;
        } catch {
          window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
        }
      });
    }
    if (els.sendWhatsappBtn) {
      els.sendWhatsappBtn.addEventListener("click", () => {
        const msg = buildWhatsAppMessage();
        if (!msg) return;
        window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
      });
    }
    els.confirmInlineBtn.addEventListener("click", () => confirmOrder(els.inlineConfirmation));

    // Drawer controls
    els.openBasketBtn.addEventListener("click", openBasket);
    els.closeBasketBtn.addEventListener("click", closeBasket);
    els.basketBackdrop.addEventListener("click", closeBasket);
    els.confirmOrderBtn.addEventListener("click", () => confirmOrder(els.orderConfirmation));

    els.basketItems.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-basket-action]");
      if (!btn) return;
      const { basketAction, id } = btn.dataset;
      const product = MILL_PRODUCTS.find((p) => p.id === id);
      if (!product) return;

      const current = Number(state.basket[id] || 0);
      if (basketAction === "inc") setItemQty(id, current + product.stepKg);
      else if (basketAction === "dec") setItemQty(id, current - product.stepKg);
      else if (basketAction === "remove") setItemQty(id, 0);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !els.basketDrawer.hidden) closeBasket();
    });

    // Savings calculator
    els.familySizeRange.addEventListener("input", () => {
      const size = Number(els.familySizeRange.value);
      els.monthlyKgRange.value = String(Math.min(90, Math.max(12, size * 13)));
      updateCalculator();
    });
    els.monthlyKgRange.addEventListener("input", updateCalculator);
  }

  function refreshFromStore() {
    MILL_PRODUCTS = VGroStore.getCatalog();
    HANDLING_FEE_PER_KG = VGroStore.getSettings().handlingFeePerKg;
    const allTab = document.getElementById("tab-all-btn");
    if (allTab) allTab.textContent = `All (${MILL_PRODUCTS.length})`;
    if (els.plHandlingTh) els.plHandlingTh.textContent = `Handling (₹${HANDLING_FEE_PER_KG}/kg)`;
    renderChecklist();
    renderPriceListAndSummary();
    updateCalculator();
  }

  async function syncFromServer() {
    try {
      const res = await fetch("/api/catalog");
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.products) && data.products.length > 0) {
        VGroStore.saveCatalog(data.products);
      }
      if (data.settings && typeof data.settings.handlingFeePerKg === "number") {
        VGroStore.saveSettings(data.settings);
      }
      refreshFromStore();
    } catch {
      // Offline/static fallback
    }
  }

  function init() {
    refreshFromStore();
    syncCustomerInputs();
    renderCustomerBanner();
    bindEvents();
    syncFromServer();

    window.addEventListener("storage", (e) => {
      if (e.key === VGroStore.KEYS.CATALOG || e.key === VGroStore.KEYS.SETTINGS) {
        refreshFromStore();
      }
    });
  }

  init();
})();
