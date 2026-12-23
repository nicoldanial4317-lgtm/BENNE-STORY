(function () {
  const state = {
    pin: sessionStorage.getItem('benne_admin_pin') || '',
    enteredPin: '',
    orders: [],
    analytics: null,
    filter: 'active',
    soundEnabled: true,
    sse: null,
    knownOrderIds: new Set()
  };

  const el = {
    pinOverlay: document.getElementById('pinOverlay'),
    pinDots: document.getElementById('pinDots'),
    pinError: document.getElementById('pinError'),
    pinClearBtn: document.getElementById('pinClearBtn'),
    pinUnlockBtn: document.getElementById('pinUnlockBtn'),
    lockScreenBtn: document.getElementById('lockScreenBtn'),
    soundToggleBtn: document.getElementById('soundToggleBtn'),
    testSoundBtn: document.getElementById('testSoundBtn'),
    connectionStatus: document.getElementById('connectionStatus'),
    statRevenue: document.getElementById('statRevenue'),
    statOrders: document.getElementById('statOrders'),
    statActive: document.getElementById('statActive'),
    statTopDish: document.getElementById('statTopDish'),
    ordersGrid: document.getElementById('ordersGrid'),
    topItemsChart: document.getElementById('topItemsChart'),
    refreshOrdersBtn: document.getElementById('refreshOrdersBtn'),
    qrBaseUrlInput: document.getElementById('qrBaseUrlInput'),
    regenerateQrBtn: document.getElementById('regenerateQrBtn'),
    printQrBtn: document.getElementById('printQrBtn'),
    qrGrid: document.getElementById('qrGrid')
  };

  function formatINR(n) {
    return `₹${Number(n || 0).toLocaleString('en-IN')}`;
  }

  // --- Synthesized Subtle Kitchen Bell Chime (Web Audio API, no audio file needed) ---
  function playOrderChime() {
    if (!state.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const tones = [
        { freq: 880, start: 0, dur: 0.22 },
        { freq: 1174.66, start: 0.14, dur: 0.36 }
      ];

      for (const t of tones) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(t.freq, now + t.start);
        gain.gain.setValueAtTime(0.001, now + t.start);
        gain.gain.exponentialRampToValueAtTime(0.22, now + t.start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + t.start + t.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + t.start);
        osc.stop(now + t.start + t.dur + 0.02);
      }
    } catch (_) {}
  }

  // --- PIN Pad Logic ---
  function renderPinDots() {
    const dots = el.pinDots.querySelectorAll('.pin-dot');
    dots.forEach((d, i) => d.classList.toggle('filled', i < state.enteredPin.length));
  }

  async function verifyPin(pinToCheck) {
    el.pinError.textContent = '';
    try {
      const res = await fetch('/api/admin/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinToCheck })
      });
      if (!res.ok) {
        el.pinError.textContent = 'Incorrect PIN. Please try again.';
        state.enteredPin = '';
        renderPinDots();
        return false;
      }
      state.pin = pinToCheck;
      sessionStorage.setItem('benne_admin_pin', pinToCheck);
      el.pinOverlay.classList.add('hidden');
      initDashboard();
      return true;
    } catch (err) {
      el.pinError.textContent = 'Network error verifying PIN.';
      return false;
    }
  }

  function setupPinPad() {
    document.querySelectorAll('.pin-key[data-digit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.enteredPin.length >= 6) return;
        state.enteredPin += btn.dataset.digit;
        renderPinDots();
        if (state.enteredPin.length === 4) {
          verifyPin(state.enteredPin);
        }
      });
    });

    el.pinClearBtn.addEventListener('click', () => {
      state.enteredPin = '';
      el.pinError.textContent = '';
      renderPinDots();
    });

    el.pinUnlockBtn.addEventListener('click', () => {
      if (state.enteredPin) verifyPin(state.enteredPin);
    });

    document.addEventListener('keydown', (e) => {
      if (el.pinOverlay.classList.contains('hidden')) return;
      if (/^\d$/.test(e.key)) {
        if (state.enteredPin.length < 6) {
          state.enteredPin += e.key;
          renderPinDots();
          if (state.enteredPin.length === 4) verifyPin(state.enteredPin);
        }
      } else if (e.key === 'Backspace') {
        state.enteredPin = state.enteredPin.slice(0, -1);
        renderPinDots();
      } else if (e.key === 'Enter' && state.enteredPin) {
        verifyPin(state.enteredPin);
      }
    });
  }

  // --- Orders & Analytics ---
  async function loadOrders(notifyOnNew = false) {
    if (!state.pin) return;
    try {
      const res = await fetch('/api/orders', {
        headers: { 'x-admin-pin': state.pin }
      });
      if (res.status === 401) {
        lockScreen();
        return;
      }
      const data = await res.json();
      const incomingOrders = data.orders || [];

      if (notifyOnNew && state.knownOrderIds.size > 0) {
        const hasBrandNew = incomingOrders.some((o) => !state.knownOrderIds.has(o.id) && o.status === 'Received');
        if (hasBrandNew) playOrderChime();
      }

      state.knownOrderIds = new Set(incomingOrders.map((o) => o.id));
      state.orders = incomingOrders;
      state.analytics = data.analytics;
      renderStats();
      renderOrders();
      renderAnalytics();
    } catch (err) {
      el.connectionStatus.textContent = 'Sync Interrupted — Retrying...';
    }
  }

  async function updateOrderStatus(orderId, status) {
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': state.pin
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        await loadOrders(false);
      }
    } catch (_) {}
  }

  function renderStats() {
    const a = state.analytics || { todayRevenue: 0, todayOrderCount: 0, activeKitchenOrders: 0, topItems: [] };
    el.statRevenue.textContent = formatINR(a.todayRevenue);
    el.statOrders.textContent = a.todayOrderCount;
    el.statActive.textContent = a.activeKitchenOrders;
    el.statTopDish.textContent = a.topItems && a.topItems.length ? `${a.topItems[0].name} (${a.topItems[0].qty})` : '—';
  }

  function renderOrders() {
    const list = state.orders.filter((o) => {
      if (state.filter === 'active') {
        return o.status === 'Received' || o.status === 'Preparing' || o.status === 'Ready to Serve';
      }
      if (state.filter === 'all') return true;
      return o.status === state.filter;
    });

    if (list.length === 0) {
      el.ordersGrid.innerHTML = `
        <div class="stat-card" style="grid-column:1 / -1; text-align:center; padding:36px;">
          <p style="margin:0; color:var(--muted);">No orders in this view right now.</p>
        </div>
      `;
      return;
    }

    el.ordersGrid.innerHTML = list.map((order) => {
      const tableText = String(order.tableNumber).toLowerCase() === 'takeaway'
        ? 'Takeaway'
        : `Table ${order.tableNumber}`;
      const timeStr = new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
      const statusClass = order.status === 'Ready to Serve' ? 'Ready' : order.status;

      const itemsHtml = (order.items || []).map((item) => {
        const customParts = [`Spice: ${item.spiceLevel}`];
        if (item.addons && item.addons.length) {
          customParts.push(item.addons.map((a) => a.name).join(', '));
        }
        if (item.notes) customParts.push(`Note: "${item.notes}"`);
        return `
          <div class="order-item-line">
            <div><strong>${item.quantity}× ${item.name}</strong> — ${formatINR(item.lineTotal)}</div>
            <div class="order-item-custom">${customParts.join(' • ')}</div>
          </div>
        `;
      }).join('');

      let actionButtons = '';
      if (order.status === 'Received') {
        actionButtons = `
          <button class="status-action-btn btn-prepare" data-id="${order.id}" data-next="Preparing" type="button">Start Preparing</button>
          <button class="status-action-btn btn-cancel" data-id="${order.id}" data-next="Cancelled" type="button">Cancel</button>
        `;
      } else if (order.status === 'Preparing') {
        actionButtons = `
          <button class="status-action-btn btn-ready" data-id="${order.id}" data-next="Ready to Serve" type="button">Mark Ready</button>
          <button class="status-action-btn btn-cancel" data-id="${order.id}" data-next="Cancelled" type="button">Cancel</button>
        `;
      } else if (order.status === 'Ready to Serve') {
        actionButtons = `
          <button class="status-action-btn btn-served" data-id="${order.id}" data-next="Served" type="button">Mark Served ✓</button>
        `;
      }

      const customerInfo = order.customerName || order.customerPhone
        ? ` • Guest: ${[order.customerName, order.customerPhone].filter(Boolean).join(' / ')}`
        : '';

      return `
        <article class="order-card status-${statusClass}">
          <div>
            <div class="order-top">
              <span class="table-tag">${tableText}</span>
              <span class="status-badge ${statusClass}">${order.status}</span>
            </div>
            <div class="order-meta">
              <strong>${order.id}</strong> • ${timeStr}${customerInfo}
            </div>
            <div class="order-items">${itemsHtml}</div>
          </div>
          <div>
            <div class="order-total-row">
              <span>Total (incl. ${order.gstPercent || 5}% GST)</span>
              <span>${formatINR(order.total)}</span>
            </div>
            <div class="order-actions">${actionButtons}</div>
          </div>
        </article>
      `;
    }).join('');

    el.ordersGrid.querySelectorAll('.status-action-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        updateOrderStatus(btn.dataset.id, btn.dataset.next);
      });
    });
  }

  function renderAnalytics() {
    const items = (state.analytics && state.analytics.topItems) || [];
    if (!items.length) {
      el.topItemsChart.innerHTML = '<p style="color:var(--muted);">No completed orders recorded yet today.</p>';
      return;
    }
    const maxQty = Math.max(...items.map((i) => i.qty), 1);
    el.topItemsChart.innerHTML = items.map((item) => `
      <div class="top-item-row">
        <div class="top-item-name">${item.name}</div>
        <div class="top-item-bar-wrap">
          <div class="top-item-bar" style="width:${Math.round((item.qty / maxQty) * 100)}%"></div>
        </div>
        <strong style="min-width:46px; text-align:right;">${item.qty} sold</strong>
      </div>
    `).join('');
  }

  // --- QR Code Generator (Table 1 to 15 + Takeaway) ---
  function renderQrGrid() {
    let base = (el.qrBaseUrlInput.value || window.location.origin).trim().replace(/\/+$/, '');
    if (base && !/^https?:\/\//i.test(base)) {
      base = `https://${base}`;
      el.qrBaseUrlInput.value = base;
    }
    const targets = [];
    for (let i = 1; i <= 15; i += 1) {
      targets.push({ label: `Table ${i}`, param: String(i) });
    }
    targets.push({ label: 'Takeaway Counter', param: 'Takeaway' });

    el.qrGrid.innerHTML = targets.map((t) => {
      const targetUrl = `${base}/?table=${encodeURIComponent(t.param)}`;
      const qrImgSrc = `/api/qr?url=${encodeURIComponent(targetUrl)}&table=${encodeURIComponent(t.param)}`;
      return `
        <div class="qr-card">
          <div class="qr-card-brand">BENNE STORY</div>
          <div class="qr-card-table">${t.label}</div>
          <img src="${qrImgSrc}" alt="QR Code for ${t.label}" />
          <div class="qr-card-link">${targetUrl}</div>
          <a class="admin-btn solid no-print" href="${qrImgSrc}&download=1" download="benne-story-${t.param}-qr.png">
            ⬇ Download PNG
          </a>
        </div>
      `;
    }).join('');
  }

  function connectAdminRealtime() {
    if (state.sse) state.sse.close();
    if (window.EventSource) {
      const sse = new EventSource('/api/events');
      sse.addEventListener('connected', () => {
        el.connectionStatus.textContent = 'Live Kitchen Sync Active (Real-Time)';
      });
      sse.addEventListener('order:new', () => {
        playOrderChime();
        loadOrders(false);
      });
      sse.addEventListener('order:updated', () => {
        loadOrders(false);
      });
      sse.onerror = () => {
        el.connectionStatus.textContent = 'Auto-Polling Active';
      };
      state.sse = sse;
    }

    if (!connectAdminRealtime._pollTimer) {
      connectAdminRealtime._pollTimer = setInterval(() => loadOrders(true), 6000);
    }
  }

  function lockScreen() {
    state.pin = '';
    state.enteredPin = '';
    sessionStorage.removeItem('benne_admin_pin');
    renderPinDots();
    el.pinOverlay.classList.remove('hidden');
  }

  function bindDashboardEvents() {
    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.nav-tab').forEach((t) => t.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.add('hidden'));
        tab.classList.add('active');
        document.getElementById(tab.dataset.tab).classList.remove('hidden');
      });
    });

    document.querySelectorAll('.filter-pill[data-filter]').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.filter-pill[data-filter]').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        state.filter = pill.dataset.filter;
        renderOrders();
      });
    });

    el.refreshOrdersBtn.addEventListener('click', () => loadOrders(false));
    el.lockScreenBtn.addEventListener('click', lockScreen);

    el.soundToggleBtn.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      el.soundToggleBtn.textContent = state.soundEnabled ? '🔔 Chime: ON' : '🔕 Chime: OFF';
      el.soundToggleBtn.classList.toggle('solid', state.soundEnabled);
    });

    el.testSoundBtn.addEventListener('click', () => {
      const prev = state.soundEnabled;
      state.soundEnabled = true;
      playOrderChime();
      state.soundEnabled = prev;
    });

    el.regenerateQrBtn.addEventListener('click', renderQrGrid);
    el.printQrBtn.addEventListener('click', () => window.print());
  }

  let initialized = false;
  function initDashboard() {
    if (!initialized) {
      el.qrBaseUrlInput.value = window.location.origin;
      renderQrGrid();
      bindDashboardEvents();
      connectAdminRealtime();
      initialized = true;
    }
    loadOrders(false);
  }

  // --- Boot ---
  setupPinPad();
  if (state.pin) {
    verifyPin(state.pin);
  }
})();
