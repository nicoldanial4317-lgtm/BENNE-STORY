require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');
const MENU = require('./public/js/menu-data');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PIN = String(process.env.ADMIN_PIN || '9999').trim();
const GST_PERCENT = Number(process.env.GST_PERCENT || 5);

const DATA_DIR = path.join(__dirname, 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');

const VALID_STATUSES = ['Received', 'Preparing', 'Ready to Serve', 'Served', 'Cancelled'];
const ITEM_MAP = MENU.getItemMap();
const ADDON_MAP = Object.fromEntries(MENU.ADDONS.map((a) => [a.id, a]));

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// --- Persistence Helpers ---
function ensureOrdersStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(ORDERS_FILE)) {
    const initial = { lastSeq: 1000, orders: [] };
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(initial, null, 2), 'utf8');
  }
}

function readStore() {
  ensureOrdersStore();
  try {
    const raw = fs.readFileSync(ORDERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      lastSeq: typeof parsed.lastSeq === 'number' ? parsed.lastSeq : 1000,
      orders: Array.isArray(parsed.orders) ? parsed.orders : []
    };
  } catch (err) {
    console.error('Failed to read orders.json:', err.message);
    return { lastSeq: 1000, orders: [] };
  }
}

function writeStore(store) {
  ensureOrdersStore();
  const tmpFile = `${ORDERS_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpFile, ORDERS_FILE);
}

// --- Real-time SSE Clients ---
const sseClients = new Set();

function broadcastEvent(eventName, payload) {
  const data = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(data);
    } catch (_) {
      sseClients.delete(res);
    }
  }
}

// --- Auth Middleware for Admin ---
function requireAdminPin(req, res, next) {
  const provided = String(req.headers['x-admin-pin'] || req.query.pin || '').trim();
  if (!provided || provided !== ADMIN_PIN) {
    return res.status(401).json({ error: 'Invalid or missing Admin PIN' });
  }
  next();
}

// --- Analytics Calculator ---
function computeAnalytics(orders) {
  const todayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const todaysOrders = orders.filter((o) => {
    const orderDay = new Date(o.createdAt).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    return orderDay === todayStr;
  });

  const nonCancelledToday = todaysOrders.filter((o) => o.status !== 'Cancelled');
  const todayRevenue = nonCancelledToday.reduce((sum, o) => sum + Number(o.total || 0), 0);
  const activeCount = orders.filter((o) => o.status === 'Received' || o.status === 'Preparing' || o.status === 'Ready to Serve').length;

  const itemCounts = {};
  for (const order of nonCancelledToday) {
    for (const item of order.items || []) {
      itemCounts[item.name] = (itemCounts[item.name] || 0) + Number(item.quantity || 1);
    }
  }

  const topItems = Object.entries(itemCounts)
    .map(([name, qty]) => ({ name, qty }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 6);

  return {
    todayRevenue,
    todayOrderCount: nonCancelledToday.length,
    activeKitchenOrders: activeCount,
    topItems
  };
}

// --- API Routes ---
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'BENNE STORY QR Ordering', timestamp: new Date().toISOString() });
});

app.get('/api/menu', (_req, res) => {
  res.json({
    brand: 'BENNE STORY',
    tagline: 'Idli. Dosa. Coffee. — A Celebration of Authentic South Indian Flavors',
    gstPercent: GST_PERCENT,
    addons: MENU.ADDONS,
    spiceLevels: MENU.SPICE_LEVELS,
    quickNotes: MENU.QUICK_NOTES,
    categories: MENU.CATEGORIES
  });
});

app.post('/api/admin/verify-pin', (req, res) => {
  const provided = String((req.body && req.body.pin) || '').trim();
  if (provided === ADMIN_PIN) {
    return res.json({ valid: true });
  }
  return res.status(401).json({ valid: false, error: 'Incorrect PIN. Please try again.' });
});

app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);
  sseClients.add(res);

  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch (_) {
      clearInterval(heartbeat);
      sseClients.delete(res);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    sseClients.delete(res);
  });
});

app.get('/api/orders', requireAdminPin, (_req, res) => {
  const store = readStore();
  const sorted = [...store.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({
    orders: sorted,
    analytics: computeAnalytics(sorted)
  });
});

app.get('/api/orders/table/:table', (req, res) => {
  const tableVal = String(req.params.table || '').trim();
  const store = readStore();
  const matches = store.orders
    .filter((o) => String(o.tableNumber).toLowerCase() === tableVal.toLowerCase())
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);
  res.json({ orders: matches });
});

app.get('/api/orders/:id', (req, res) => {
  const store = readStore();
  const order = store.orders.find((o) => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json({ order });
});

app.post('/api/orders', (req, res) => {
  const body = req.body || {};
  const tableNumber = String(body.tableNumber || '').trim();
  const rawItems = Array.isArray(body.items) ? body.items : [];

  if (!tableNumber) {
    return res.status(400).json({ error: 'Table number is required.' });
  }
  if (rawItems.length === 0) {
    return res.status(400).json({ error: 'Your cart is empty.' });
  }

  const sanitizedItems = [];
  let subtotal = 0;

  for (const raw of rawItems) {
    const canonical = ITEM_MAP[raw.itemId];
    if (!canonical) {
      return res.status(400).json({ error: `Unknown menu item: ${raw.itemId}` });
    }
    const quantity = Math.max(1, Math.min(50, parseInt(raw.quantity, 10) || 1));
    const spiceLevel = MENU.SPICE_LEVELS.includes(raw.spiceLevel) ? raw.spiceLevel : 'Medium';

    const rawAddonIds = Array.isArray(raw.addons) ? raw.addons : [];
    const uniqueAddonIds = [...new Set(rawAddonIds)].filter((id) => Boolean(ADDON_MAP[id]));
    const addons = uniqueAddonIds.map((id) => ADDON_MAP[id]);
    const addonsCost = addons.reduce((s, a) => s + a.price, 0);

    const unitPrice = canonical.price + addonsCost;
    const lineTotal = unitPrice * quantity;
    subtotal += lineTotal;

    sanitizedItems.push({
      itemId: canonical.id,
      name: canonical.name,
      basePrice: canonical.price,
      quantity,
      spiceLevel,
      addons,
      notes: String(raw.notes || '').trim().slice(0, 160),
      unitPrice,
      lineTotal
    });
  }

  const gst = Math.round((subtotal * GST_PERCENT) / 100);
  const total = subtotal + gst;

  const store = readStore();
  const nextSeq = store.lastSeq + 1;
  const now = new Date().toISOString();

  const order = {
    id: `BS-${nextSeq}`,
    tableNumber,
    customerName: String(body.customerName || '').trim().slice(0, 60),
    customerPhone: String(body.customerPhone || '').trim().slice(0, 20),
    items: sanitizedItems,
    subtotal,
    gstPercent: GST_PERCENT,
    gst,
    total,
    status: 'Received',
    createdAt: now,
    updatedAt: now
  };

  store.lastSeq = nextSeq;
  store.orders.push(order);
  writeStore(store);

  broadcastEvent('order:new', { order });
  res.status(201).json({ order });
});

app.patch('/api/orders/:id/status', requireAdminPin, (req, res) => {
  const nextStatus = String((req.body && req.body.status) || '').trim();
  if (!VALID_STATUSES.includes(nextStatus)) {
    return res.status(400).json({ error: 'Invalid order status' });
  }

  const store = readStore();
  const idx = store.orders.findIndex((o) => o.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }

  store.orders[idx].status = nextStatus;
  store.orders[idx].updatedAt = new Date().toISOString();
  writeStore(store);

  const updatedOrder = store.orders[idx];
  broadcastEvent('order:updated', { order: updatedOrder });
  res.json({ order: updatedOrder });
});

app.get('/api/qr', async (req, res) => {
  try {
    const url = String(req.query.url || '').trim();
    if (!url) {
      return res.status(400).json({ error: 'Missing url parameter' });
    }
    const format = String(req.query.format || 'png').toLowerCase();
    const qrOptions = {
      margin: 4,
      errorCorrectionLevel: 'M',
      color: { dark: '#000000', light: '#FFFFFF' }
    };

    if (format === 'svg') {
      const svg = await QRCode.toString(url, {
        ...qrOptions,
        type: 'svg'
      });
      res.setHeader('Content-Type', 'image/svg+xml');
      return res.send(svg);
    }

    const buffer = await QRCode.toBuffer(url, {
      ...qrOptions,
      width: 600
    });
    res.setHeader('Content-Type', 'image/png');
    if (req.query.download === '1') {
      const tableLabel = String(req.query.table || 'table').replace(/[^a-zA-Z0-9_-]/g, '');
      res.setHeader('Content-Disposition', `attachment; filename="benne-story-${tableLabel}-qr.png"`);
    }
    res.send(buffer);
  } catch (err) {
    console.error('QR generation error:', err);
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

// --- Page Routes ---
app.get('/admin', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found' });
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

ensureOrdersStore();

app.listen(PORT, () => {
  console.log(`\n☕ BENNE STORY QR Ordering & Kitchen Server running on http://localhost:${PORT}`);
  console.log(`   Customer Menu: http://localhost:${PORT}/?table=1`);
  console.log(`   Kitchen Admin: http://localhost:${PORT}/admin (PIN: ${ADMIN_PIN})\n`);
});
