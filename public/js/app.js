(function () {
  const MENU = window.BENNE_MENU;
  const GST_PERCENT = 5;

  const state = {
    tableNumber: null,
    cart: [],
    searchQuery: '',
    activeCategoryId: MENU.CATEGORIES[0].id,
    customizingItem: null,
    customSpice: 'Medium',
    customAddons: new Set(),
    activeOrder: null,
    sse: null
  };

  // --- DOM Refs ---
  const el = {
    tableBadgeBtn: document.getElementById('tableBadgeBtn'),
    tableBadgeText: document.getElementById('tableBadgeText'),
    headerOrderBtn: document.getElementById('headerOrderBtn'),
    headerCartCount: document.getElementById('headerCartCount'),
    exploreMenuBtn: document.getElementById('exploreMenuBtn'),
    findLocationBtn: document.getElementById('findLocationBtn'),
    locationModal: document.getElementById('locationModal'),
    closeLocationModal: document.getElementById('closeLocationModal'),
    locationSelectTableBtn: document.getElementById('locationSelectTableBtn'),
    trackOrderBtn: document.getElementById('trackOrderBtn'),
    trackBtnLabel: document.getElementById('trackBtnLabel'),
    searchInput: document.getElementById('searchInput'),
    searchClearBtn: document.getElementById('searchClearBtn'),
    categoryTabs: document.getElementById('categoryTabs'),
    menuContainer: document.getElementById('menuContainer'),
    liveTrackerCard: document.getElementById('liveTrackerCard'),
    trackerOrderId: document.getElementById('trackerOrderId'),
    trackerTable: document.getElementById('trackerTable'),
    trackerMeta: document.getElementById('trackerMeta'),
    trackerSteps: document.getElementById('trackerSteps'),
    trackerRefreshBtn: document.getElementById('trackerRefreshBtn'),
    floatingCartBar: document.getElementById('floatingCartBar'),
    cartBarCount: document.getElementById('cartBarCount'),
    cartBarTotal: document.getElementById('cartBarTotal'),
    cartBarTable: document.getElementById('cartBarTable'),
    tableModal: document.getElementById('tableModal'),
    closeTableModal: document.getElementById('closeTableModal'),
    tableGrid: document.getElementById('tableGrid'),
    customModal: document.getElementById('customModal'),
    closeCustomModal: document.getElementById('closeCustomModal'),
    customItemImg: document.getElementById('customItemImg'),
    customItemName: document.getElementById('customItemName'),
    customItemDesc: document.getElementById('customItemDesc'),
    customItemBasePrice: document.getElementById('customItemBasePrice'),
    spicePills: document.getElementById('spicePills'),
    addonList: document.getElementById('addonList'),
    quickNotesChips: document.getElementById('quickNotesChips'),
    customNotesInput: document.getElementById('customNotesInput'),
    customLiveTotal: document.getElementById('customLiveTotal'),
    confirmAddBtn: document.getElementById('confirmAddBtn'),
    cartModal: document.getElementById('cartModal'),
    closeCartModal: document.getElementById('closeCartModal'),
    cartSheetTable: document.getElementById('cartSheetTable'),
    cartItemsContainer: document.getElementById('cartItemsContainer'),
    billSubtotal: document.getElementById('billSubtotal'),
    billGstRate: document.getElementById('billGstRate'),
    billGst: document.getElementById('billGst'),
    billTotal: document.getElementById('billTotal'),
    customerNameInput: document.getElementById('customerNameInput'),
    customerPhoneInput: document.getElementById('customerPhoneInput'),
    placeOrderBtn: document.getElementById('placeOrderBtn'),
    placeOrderTotal: document.getElementById('placeOrderTotal'),
    toast: document.getElementById('toast')
  };

  // --- Custom SVG Fallbacks (guaranteed zero broken images) ---
  function getSvgFallbackDataUri(type) {
    const svgs = {
      'benne-dosa': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><ellipse cx="60" cy="96" rx="46" ry="12" fill="#E6D5B8"/><path d="M18 76 Q60 22 104 76 Q60 94 18 76 Z" fill="#D59B3E" stroke="#8B5A1B" stroke-width="2.5"/><rect x="52" y="48" width="16" height="12" rx="3" fill="#FFFDF5" stroke="#E0C88B"/><circle cx="34" cy="84" r="10" fill="#FFFDF5" stroke="#C8963E"/><circle cx="86" cy="84" r="10" fill="#B84A27" stroke="#C8963E"/></svg>`,
      'ghee-dosa': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><ellipse cx="60" cy="96" rx="46" ry="11" fill="#E6D5B8"/><polygon points="22,82 62,24 98,82" fill="#C97C26" stroke="#7A4110" stroke-width="2.5"/><circle cx="58" cy="58" r="5" fill="#A63420"/><circle cx="67" cy="68" r="4" fill="#A63420"/><circle cx="50" cy="70" r="4" fill="#F6C85F"/></svg>`,
      'uttapam': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><ellipse cx="60" cy="72" rx="44" ry="26" fill="#E3B25C" stroke="#8E5B1E" stroke-width="2.5"/><circle cx="48" cy="66" r="5" fill="#C83E37"/><circle cx="68" cy="62" r="5" fill="#9E3B6E"/><circle cx="72" cy="78" r="4" fill="#2E5A27"/><circle cx="54" cy="80" r="4" fill="#C83E37"/></svg>`,
      'idli': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><ellipse cx="60" cy="92" rx="44" ry="14" fill="#C8963E"/><ellipse cx="60" cy="68" rx="34" ry="18" fill="#FFFDF8" stroke="#E5D8C1" stroke-width="2"/><circle cx="55" cy="64" r="3" fill="#B84A27"/><circle cx="66" cy="68" r="3" fill="#2E5A27"/></svg>`,
      'vada': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><ellipse cx="60" cy="84" rx="44" ry="18" fill="#B84A27" stroke="#C8963E" stroke-width="2.5"/><ellipse cx="60" cy="68" rx="28" ry="18" fill="#C87D2E" stroke="#7A4414" stroke-width="2.5"/><ellipse cx="60" cy="67" rx="9" ry="6" fill="#B84A27"/></svg>`,
      'upma': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M22 66 C22 102, 98 102, 98 66 Z" fill="#C8963E"/><ellipse cx="60" cy="64" rx="36" ry="16" fill="#F2D785"/><circle cx="52" cy="60" r="3" fill="#3B1F12"/><circle cx="68" cy="63" r="4" fill="#2E5A27"/></svg>`,
      'rice': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M20 66 C20 104, 100 104, 100 66 Z" fill="#C8963E"/><ellipse cx="60" cy="62" rx="38" ry="18" fill="#D97228"/><circle cx="50" cy="58" r="4" fill="#F6C85F"/><circle cx="70" cy="60" r="4" fill="#2E5A27"/></svg>`,
      'sweet': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><ellipse cx="60" cy="90" rx="42" ry="12" fill="#C8963E"/><rect x="30" y="54" width="28" height="24" rx="4" fill="#E3A939" stroke="#9C6B16" stroke-width="2"/><rect x="62" y="58" width="28" height="24" rx="4" fill="#D89828" stroke="#9C6B16" stroke-width="2"/></svg>`,
      'filter-coffee': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M32 82 C32 102, 88 102, 88 82 Z" fill="#C8963E"/><path d="M40 42 L80 42 L74 84 L46 84 Z" fill="#D9A74A" stroke="#8E6319" stroke-width="2"/><ellipse cx="60" cy="42" rx="20" ry="6" fill="#FFFDF8"/><ellipse cx="60" cy="42" rx="14" ry="4" fill="#6F3E22"/></svg>`,
      'cold-coffee': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M42 28 L78 28 L72 98 L48 98 Z" fill="#8C583A" stroke="#3B1F12" stroke-width="2"/><ellipse cx="60" cy="30" rx="18" ry="6" fill="#FFF8EE"/></svg>`,
      'water': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect x="44" y="26" width="32" height="72" rx="10" fill="#CFEBFB" stroke="#5FA8D3" stroke-width="2.5"/><rect x="52" y="18" width="16" height="8" rx="2" fill="#2E5A27"/></svg>`
    };
    const raw = svgs[type] || svgs['benne-dosa'];
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(raw)}`;
  }

  // --- Helpers ---
  function formatINR(amount) {
    return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.toast.classList.remove('show'), 2600);
  }

  function saveCart() {
    localStorage.setItem('benne_cart_v1', JSON.stringify(state.cart));
  }

  function loadSavedState() {
    try {
      const savedCart = JSON.parse(localStorage.getItem('benne_cart_v1') || '[]');
      if (Array.isArray(savedCart)) state.cart = savedCart;
    } catch (_) {
      state.cart = [];
    }

    const params = new URLSearchParams(window.location.search);
    const urlTable = params.get('table');
    if (urlTable) {
      setTable(urlTable, false);
    } else {
      const savedTable = localStorage.getItem('benne_table_v1');
      if (savedTable) {
        setTable(savedTable, false);
      } else {
        openTableModal();
      }
    }

    const savedOrderId = localStorage.getItem('benne_active_order_id');
    if (savedOrderId) {
      fetchOrderStatus(savedOrderId);
    }
  }

  function setTable(val, persist = true) {
    const clean = String(val).trim();
    state.tableNumber = clean;
    if (persist) {
      localStorage.setItem('benne_table_v1', clean);
    }
    const label = clean.toLowerCase() === 'takeaway' ? 'Takeaway' : `Table ${clean}`;
    el.tableBadgeText.textContent = label;
    el.cartSheetTable.textContent = label;
    updateCartBar();
  }

  // --- Table Selector Modal ---
  function renderTableGrid() {
    const buttons = [];
    for (let i = 1; i <= 15; i += 1) {
      const active = String(state.tableNumber) === String(i) ? 'selected' : '';
      buttons.push(`<button class="table-option ${active}" data-table="${i}" type="button">Table ${i}</button>`);
    }
    const takeawayActive = String(state.tableNumber || '').toLowerCase() === 'takeaway' ? 'selected' : '';
    buttons.push(`<button class="table-option takeaway ${takeawayActive}" data-table="Takeaway" type="button">🛍️ Takeaway / Self-Pickup</button>`);
    el.tableGrid.innerHTML = buttons.join('');

    el.tableGrid.querySelectorAll('.table-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        setTable(btn.dataset.table);
        closeModal(el.tableModal);
        renderTableGrid();
        showToast(`Selected ${btn.dataset.table === 'Takeaway' ? 'Takeaway' : 'Table ' + btn.dataset.table}`);
      });
    });
  }

  function openTableModal() {
    renderTableGrid();
    el.tableModal.classList.add('open');
  }

  function closeModal(modalEl) {
    modalEl.classList.remove('open');
  }

  // --- Category Tabs & Menu Rendering ---
  function renderCategoryTabs() {
    el.categoryTabs.innerHTML = MENU.CATEGORIES.map((cat) => {
      const active = cat.id === state.activeCategoryId ? 'active' : '';
      const timeBadge = cat.timeWindow ? `<span class="tab-time-pill">${cat.timeWindow.label}</span>` : '';
      return `
        <button class="cat-tab ${active}" data-cat="${cat.id}" type="button" role="tab">
          <span>${cat.name}</span>
          ${timeBadge}
        </button>
      `;
    }).join('');

    el.categoryTabs.querySelectorAll('.cat-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const catId = tab.dataset.cat;
        state.activeCategoryId = catId;
        updateActiveTabUI(catId);
        const target = document.getElementById(`cat-${catId}`);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  function updateActiveTabUI(catId) {
    el.categoryTabs.querySelectorAll('.cat-tab').forEach((tab) => {
      const isMatch = tab.dataset.cat === catId;
      tab.classList.toggle('active', isMatch);
      if (isMatch) {
        tab.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    });
  }

  function renderMenu() {
    const query = state.searchQuery.trim().toLowerCase();
    const now = new Date();
    const sectionsHtml = [];

    for (const cat of MENU.CATEGORIES) {
      const filteredItems = cat.items.filter((item) => {
        if (!query) return true;
        return (
          item.name.toLowerCase().includes(query) ||
          (item.description && item.description.toLowerCase().includes(query)) ||
          cat.name.toLowerCase().includes(query)
        );
      });

      if (filteredItems.length === 0) continue;

      const availInfo = MENU.isCategoryAvailable(cat, now);
      let timeBadgeHtml = '';
      if (cat.timeWindow) {
        timeBadgeHtml = availInfo.available
          ? `<span class="time-badge available">🕒 Available Now (${cat.timeWindow.label})</span>`
          : `<span class="time-badge unavailable">🕒 Served ${cat.timeWindow.label}</span>`;
      }

      const cardsHtml = filteredItems.map((item) => {
        const fallbackUri = getSvgFallbackDataUri(item.fallbackType);
        const steamHtml = item.steam
          ? `<div class="steam-container" aria-hidden="true">
               <span class="steam-wisp"></span>
               <span class="steam-wisp"></span>
               <span class="steam-wisp"></span>
             </div>`
          : '';

        return `
          <article class="dish-card ${availInfo.available ? '' : 'outside-window'}" data-item-id="${item.id}" tabindex="0">
            <div class="dish-media">
              ${steamHtml}
              <img class="dish-img" src="${item.image}" alt="${item.name}" loading="lazy"
                onerror="this.onerror=null; this.src='${fallbackUri}';" />
            </div>
            <div class="dish-body">
              <div class="dish-meta-row">
                <span class="veg-dot" title="Pure Veg"></span>
                ${item.tag ? `<span class="dish-tag">${item.tag}</span>` : ''}
                ${item.availabilityLabel ? `<span class="dish-time-chip">${item.availabilityLabel}</span>` : ''}
              </div>
              <h3 class="dish-name">${item.name}</h3>
              <p class="dish-desc">${item.description || ''}</p>
              <div class="dish-footer">
                <span class="dish-price">${formatINR(item.price)}</span>
                <button class="add-btn" type="button" data-add-id="${item.id}">+ Customize</button>
              </div>
            </div>
          </article>
        `;
      }).join('');

      sectionsHtml.push(`
        <section class="menu-section" id="cat-${cat.id}" data-cat-section="${cat.id}">
          <div class="section-header">
            <div class="section-title-wrap">
              <h2 class="section-title">${cat.name}</h2>
              <span class="section-count">${filteredItems.length}</span>
              ${timeBadgeHtml}
            </div>
            <p class="section-subtitle">${cat.subtitle}</p>
          </div>
          <div class="menu-grid">${cardsHtml}</div>
        </section>
      `);
    }

    if (sectionsHtml.length === 0) {
      el.menuContainer.innerHTML = `
        <div class="empty-search">
          <h3 style="font-family:var(--font-display); color:var(--espresso); margin-top:0;">No dishes matched "${state.searchQuery}"</h3>
          <p>Try searching for Benne Dosa, Ghee Podi, Thatte Idli, or Filter Coffee.</p>
        </div>
      `;
      return;
    }

    el.menuContainer.innerHTML = sectionsHtml.join('');

    el.menuContainer.querySelectorAll('.dish-card').forEach((card) => {
      card.addEventListener('click', () => {
        const itemId = card.dataset.itemId;
        openCustomModal(itemId);
      });
    });

    setupScrollSpy();
  }

  function setupScrollSpy() {
    if (setupScrollSpy._observer) {
      setupScrollSpy._observer.disconnect();
    }
    const sections = document.querySelectorAll('[data-cat-section]');
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const catId = entry.target.dataset.catSection;
            state.activeCategoryId = catId;
            updateActiveTabUI(catId);
            break;
          }
        }
      },
      { rootMargin: '-140px 0px -65% 0px', threshold: 0.05 }
    );

    sections.forEach((sec) => observer.observe(sec));
    setupScrollSpy._observer = observer;
  }

  // --- Customization Modal ---
  function openCustomModal(itemId) {
    const itemMap = MENU.getItemMap();
    const item = itemMap[itemId];
    if (!item) return;

    state.customizingItem = item;
    state.customSpice = 'Medium';
    state.customAddons = new Set();
    el.customNotesInput.value = '';

    const fallbackUri = getSvgFallbackDataUri(item.fallbackType);
    el.customItemImg.src = item.image;
    el.customItemImg.onerror = () => {
      el.customItemImg.onerror = null;
      el.customItemImg.src = fallbackUri;
    };
    el.customItemName.textContent = item.name;
    el.customItemDesc.textContent = item.description || '';
    el.customItemBasePrice.textContent = formatINR(item.price);

    renderCustomOptions();
    updateCustomLivePrice();
    el.customModal.classList.add('open');
  }

  function renderCustomOptions() {
    el.spicePills.innerHTML = MENU.SPICE_LEVELS.map((lvl) => `
      <button class="spice-pill ${lvl === state.customSpice ? 'active' : ''}" data-spice="${lvl}" type="button">${lvl}</button>
    `).join('');

    el.spicePills.querySelectorAll('.spice-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.customSpice = btn.dataset.spice;
        renderCustomOptions();
      });
    });

    el.addonList.innerHTML = MENU.ADDONS.map((addon) => `
      <label class="addon-row">
        <span class="addon-left">
          <input type="checkbox" value="${addon.id}" ${state.customAddons.has(addon.id) ? 'checked' : ''} />
          <span>${addon.name}</span>
        </span>
        <span class="addon-price">+${formatINR(addon.price)}</span>
      </label>
    `).join('');

    el.addonList.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener('change', () => {
        if (cb.checked) state.customAddons.add(cb.value);
        else state.customAddons.delete(cb.value);
        updateCustomLivePrice();
      });
    });

    el.quickNotesChips.innerHTML = MENU.QUICK_NOTES.map((note) => `
      <button class="quick-chip" data-note="${note}" type="button">+ ${note}</button>
    `).join('');

    el.quickNotesChips.querySelectorAll('.quick-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const val = chip.dataset.note;
        const current = el.customNotesInput.value.trim();
        const parts = current ? current.split(',').map((s) => s.trim()).filter(Boolean) : [];
        if (!parts.includes(val)) {
          parts.push(val);
          el.customNotesInput.value = parts.join(', ');
          chip.classList.add('active');
        }
      });
    });
  }

  function updateCustomLivePrice() {
    if (!state.customizingItem) return;
    const addonsSum = MENU.ADDONS
      .filter((a) => state.customAddons.has(a.id))
      .reduce((s, a) => s + a.price, 0);
    const total = state.customizingItem.price + addonsSum;
    el.customLiveTotal.textContent = formatINR(total);
  }

  function addCustomizedItemToCart() {
    const item = state.customizingItem;
    if (!item) return;

    const addonIds = Array.from(state.customAddons).sort();
    const notes = el.customNotesInput.value.trim();
    const signature = `${item.id}|${state.customSpice}|${addonIds.join(',')}|${notes}`;

    const selectedAddons = MENU.ADDONS.filter((a) => state.customAddons.has(a.id));
    const unitPrice = item.price + selectedAddons.reduce((s, a) => s + a.price, 0);

    const existing = state.cart.find((c) => c.signature === signature);
    if (existing) {
      existing.quantity += 1;
    } else {
      state.cart.push({
        signature,
        itemId: item.id,
        name: item.name,
        basePrice: item.price,
        unitPrice,
        quantity: 1,
        spiceLevel: state.customSpice,
        addons: addonIds,
        addonNames: selectedAddons.map((a) => a.name),
        notes
      });
    }

    saveCart();
    updateCartBar();
    closeModal(el.customModal);
    showToast(`Added ${item.name} to your order`);
  }

  // --- Cart & Checkout ---
  function computeTotals() {
    const subtotal = state.cart.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
    const gst = Math.round((subtotal * GST_PERCENT) / 100);
    const total = subtotal + gst;
    const count = state.cart.reduce((sum, line) => sum + line.quantity, 0);
    return { subtotal, gst, total, count };
  }

  function updateCartBar() {
    const { total, count } = computeTotals();
    if (el.headerCartCount) {
      el.headerCartCount.textContent = count > 0 ? `(${count})` : '';
    }
    if (count === 0) {
      el.floatingCartBar.classList.add('hidden');
      return;
    }
    el.floatingCartBar.classList.remove('hidden');
    el.cartBarCount.textContent = count;
    el.cartBarTotal.textContent = `${formatINR(total)} (incl. GST)`;
    const tableLabel = state.tableNumber
      ? (state.tableNumber.toLowerCase() === 'takeaway' ? 'Takeaway' : `Table ${state.tableNumber}`)
      : 'Select Table';
    el.cartBarTable.textContent = `${tableLabel} • Tap to review & order`;
  }

  function openCartModal() {
    if (!state.tableNumber) {
      openTableModal();
      return;
    }
    renderCartContents();
    el.cartModal.classList.add('open');
  }

  function renderCartContents() {
    const { subtotal, gst, total, count } = computeTotals();

    if (count === 0) {
      el.cartItemsContainer.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:24px 0;">Your cart is empty. Add delicious dosas or filter coffee!</p>`;
      el.placeOrderBtn.disabled = true;
    } else {
      el.placeOrderBtn.disabled = false;
      el.cartItemsContainer.innerHTML = state.cart.map((line, idx) => {
        const customParts = [`Spice: ${line.spiceLevel}`];
        if (line.addonNames && line.addonNames.length) customParts.push(line.addonNames.join(', '));
        if (line.notes) customParts.push(`Note: "${line.notes}"`);

        return `
          <div class="cart-item-card">
            <div class="cart-item-top">
              <div>
                <div class="cart-item-name">${line.name}</div>
                <div class="cart-item-meta">${customParts.join(' • ')}</div>
              </div>
              <div style="text-align:right;">
                <div style="font-weight:700; font-size:0.9rem; margin-bottom:6px;">${formatINR(line.unitPrice * line.quantity)}</div>
                <div class="qty-control">
                  <button class="qty-btn" data-qty-idx="${idx}" data-delta="-1" type="button">−</button>
                  <span style="font-weight:700; font-size:0.84rem; min-width:18px; text-align:center;">${line.quantity}</span>
                  <button class="qty-btn" data-qty-idx="${idx}" data-delta="1" type="button">+</button>
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('');

      el.cartItemsContainer.querySelectorAll('.qty-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.qtyIdx);
          const delta = Number(btn.dataset.delta);
          if (!state.cart[idx]) return;
          state.cart[idx].quantity += delta;
          if (state.cart[idx].quantity <= 0) {
            state.cart.splice(idx, 1);
          }
          saveCart();
          updateCartBar();
          renderCartContents();
        });
      });
    }

    el.billSubtotal.textContent = formatINR(subtotal);
    el.billGstRate.textContent = GST_PERCENT;
    el.billGst.textContent = formatINR(gst);
    el.billTotal.textContent = formatINR(total);
    el.placeOrderTotal.textContent = formatINR(total);
  }

  async function placeOrder() {
    if (!state.tableNumber) {
      openTableModal();
      return;
    }
    if (state.cart.length === 0) return;

    el.placeOrderBtn.disabled = true;
    el.placeOrderBtn.textContent = 'Sending to Kitchen...';

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableNumber: state.tableNumber,
          customerName: el.customerNameInput.value.trim(),
          customerPhone: el.customerPhoneInput.value.trim(),
          items: state.cart.map((line) => ({
            itemId: line.itemId,
            quantity: line.quantity,
            spiceLevel: line.spiceLevel,
            addons: line.addons,
            notes: line.notes
          }))
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not place order');
      }

      state.cart = [];
      saveCart();
      updateCartBar();
      closeModal(el.cartModal);

      state.activeOrder = data.order;
      localStorage.setItem('benne_active_order_id', data.order.id);
      renderOrderTracker(data.order);
      showToast(`Order ${data.order.id} sent to kitchen!`);
      el.liveTrackerCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      showToast(err.message || 'Order failed. Please try again.');
    } finally {
      el.placeOrderBtn.disabled = false;
      const { total } = computeTotals();
      el.placeOrderBtn.innerHTML = `Place Kitchen Order • <span id="placeOrderTotal">${formatINR(total)}</span>`;
      el.placeOrderTotal = document.getElementById('placeOrderTotal');
    }
  }

  // --- Live Order Status Tracker ---
  async function fetchOrderStatus(orderId) {
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.order) {
        state.activeOrder = data.order;
        renderOrderTracker(data.order);
      }
    } catch (_) {
      // Offline or transient error
    }
  }

  function renderOrderTracker(order) {
    if (!order) {
      el.liveTrackerCard.classList.add('hidden');
      el.trackOrderBtn.classList.add('hidden');
      return;
    }

    el.liveTrackerCard.classList.remove('hidden');
    el.trackOrderBtn.classList.remove('hidden');
    el.trackBtnLabel.textContent = `${order.id}: ${order.status}`;

    el.trackerOrderId.textContent = order.id;
    el.trackerTable.textContent = order.tableNumber.toLowerCase() === 'takeaway' ? 'Takeaway' : `Table ${order.tableNumber}`;

    const timeStr = new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    el.trackerMeta.textContent = `Placed at ${timeStr} • Total ${formatINR(order.total)} • Status: ${order.status}`;

    if (order.status === 'Cancelled') {
      el.trackerSteps.innerHTML = `
        <div class="tracker-step cancelled" style="grid-column:1 / -1;">
          <div class="step-dot">✕</div>
          <div class="step-label">Order Cancelled by Kitchen</div>
        </div>
      `;
      return;
    }

    const stages = [
      { key: 'Received', label: 'Received' },
      { key: 'Preparing', label: 'Preparing' },
      { key: 'Ready to Serve', label: 'Ready to Serve' },
      { key: 'Served', label: 'Served' }
    ];
    const currentIdx = stages.findIndex((s) => s.key === order.status);

    el.trackerSteps.innerHTML = stages.map((st, i) => {
      let cls = '';
      if (i < currentIdx) cls = 'done';
      else if (i === currentIdx) cls = order.status === 'Served' ? 'done' : 'current';
      const icon = i < currentIdx || (i === currentIdx && order.status === 'Served') ? '✓' : (i + 1);
      return `
        <div class="tracker-step ${cls}">
          <div class="step-dot">${icon}</div>
          <div class="step-label">${st.label}</div>
        </div>
      `;
    }).join('');
  }

  function connectRealTimeUpdates() {
    if (window.EventSource) {
      const sse = new EventSource('/api/events');
      sse.addEventListener('order:updated', (ev) => {
        try {
          const { order } = JSON.parse(ev.data);
          if (state.activeOrder && order.id === state.activeOrder.id) {
            state.activeOrder = order;
            renderOrderTracker(order);
            showToast(`Order ${order.id} is now: ${order.status}`);
          }
        } catch (_) {}
      });
      state.sse = sse;
    }

    // Reliable fallback polling every 8 seconds if an order is active
    setInterval(() => {
      if (state.activeOrder && state.activeOrder.status !== 'Served' && state.activeOrder.status !== 'Cancelled') {
        fetchOrderStatus(state.activeOrder.id);
      }
    }, 8000);
  }

  // --- Event Bindings ---
  function bindEvents() {
    el.tableBadgeBtn.addEventListener('click', openTableModal);
    el.closeTableModal.addEventListener('click', () => closeModal(el.tableModal));
    el.tableModal.addEventListener('click', (e) => { if (e.target === el.tableModal) closeModal(el.tableModal); });

    if (el.headerOrderBtn) {
      el.headerOrderBtn.addEventListener('click', openCartModal);
    }
    if (el.exploreMenuBtn) {
      el.exploreMenuBtn.addEventListener('click', () => {
        document.getElementById('menuAnchor')?.scrollIntoView({ behavior: 'smooth' });
      });
    }
    if (el.findLocationBtn && el.locationModal) {
      el.findLocationBtn.addEventListener('click', () => el.locationModal.classList.add('open'));
    }
    if (el.closeLocationModal && el.locationModal) {
      el.closeLocationModal.addEventListener('click', () => closeModal(el.locationModal));
      el.locationModal.addEventListener('click', (e) => {
        if (e.target === el.locationModal) closeModal(el.locationModal);
      });
    }
    if (el.locationSelectTableBtn && el.locationModal) {
      el.locationSelectTableBtn.addEventListener('click', () => {
        closeModal(el.locationModal);
        openTableModal();
      });
    }
    document.querySelectorAll('.special-card[data-item-id]').forEach((card) => {
      card.addEventListener('click', () => openCustomModal(card.dataset.itemId));
    });

    el.closeCustomModal.addEventListener('click', () => closeModal(el.customModal));
    el.customModal.addEventListener('click', (e) => { if (e.target === el.customModal) closeModal(el.customModal); });
    el.confirmAddBtn.addEventListener('click', addCustomizedItemToCart);

    el.floatingCartBar.addEventListener('click', openCartModal);
    el.closeCartModal.addEventListener('click', () => closeModal(el.cartModal));
    el.cartModal.addEventListener('click', (e) => { if (e.target === el.cartModal) closeModal(el.cartModal); });
    el.placeOrderBtn.addEventListener('click', placeOrder);

    el.trackOrderBtn.addEventListener('click', () => {
      el.liveTrackerCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    el.trackerRefreshBtn.addEventListener('click', () => {
      if (state.activeOrder) fetchOrderStatus(state.activeOrder.id);
    });

    el.searchInput.addEventListener('input', () => {
      state.searchQuery = el.searchInput.value;
      el.searchClearBtn.classList.toggle('visible', state.searchQuery.length > 0);
      renderMenu();
    });

    el.searchClearBtn.addEventListener('click', () => {
      state.searchQuery = '';
      el.searchInput.value = '';
      el.searchClearBtn.classList.remove('visible');
      renderMenu();
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }

  // --- Init ---
  loadSavedState();
  renderCategoryTabs();
  renderMenu();
  updateCartBar();
  bindEvents();
  connectRealTimeUpdates();
  registerServiceWorker();
})();
