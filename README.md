# BENNE STORY — QR Table Ordering PWA & Kitchen Admin Dashboard

> **Idli. Dosa. Coffee.** — *A Celebration of Authentic South Indian Flavors*

A production-ready, mobile-first Web PWA and Android-friendly QR Table Ordering App + Kitchen Admin Dashboard built with Node.js, Express, persistent JSON storage (`data/orders.json`), Server-Sent Events (SSE) + auto-polling, and built-in Table QR code generation.

---

## Key Features

- **Authentic Royal South Indian Aesthetic**: Deep Espresso Brown (`#3B1F12`), Brass Gold (`#C8963E`), Banana Leaf Green (`#2E5A27`), and Warm Ivory/Parchment (`#FAF3E6`) with Playfair Display / Cinzel headings, floating 3D food cutouts, rising hot steam animations, and custom SVG fallbacks.
- **Customer QR Table Ordering (`/`)**:
  - Automatic table detection via `/?table=5` or a clean Table 1–15 + Takeaway modal.
  - Sticky scrollable category tabs, live search, and time-availability badges for **Upma (8 AM – 12 PM)** and **Rice (10 AM – 10 PM)**.
  - Dish customization modal: Spice Level (`Mild`, `Medium`, `Authentic Spicy`), Royal Add-ons (`Extra Pure Ghee`, `Extra White Butter`, `Extra Gunpowder Podi`, `Extra Chutney & Sambar`), and quick kitchen instructions.
  - Bottom-sheet Cart & Checkout drawer with subtotal, 5% GST, optional guest details, and live Order Status Tracker (`Received → Preparing → Ready to Serve → Served`).
- **PWA Support**: `manifest.json` + Service Worker (`public/sw.js` cache version `v1`) for fast mobile loading and offline app shell support.
- **Kitchen Admin Dashboard (`/admin`)**:
  - Numeric PIN lock screen (configured via `ADMIN_PIN` in `.env`, default `9999`).
  - Real-time incoming order queue via SSE + fallback polling with subtle Web Audio chime notification.
  - One-tap workflow buttons: `Start Preparing` → `Mark Ready` → `Mark Served` / `Cancel`.
  - Daily Revenue, Total Orders, Active Kitchen Queue, and Top Selling Items analytics.
  - Built-in QR Code Generator & Printable Table Tent cards for Table 1–15 + Takeaway.

---

## Local Setup

1. Install dependencies:
   ```bash
   pnpm install
   # or: npm install
   ```
2. Configure environment variables (optional — `.env` is already included for local dev):
   ```bash
   cp .env.example .env
   ```
   Edit `.env` to set your preferred `ADMIN_PIN`, `PORT`, and `GST_PERCENT`.
3. Start the server:
   ```bash
   npm start
   ```
4. Open in your browser:
   - **Customer Menu (Table 5):** `http://localhost:3000/?table=5`
   - **Kitchen Admin Dashboard:** `http://localhost:3000/admin` (Default PIN: `9999`)

---

## Deploying to GitHub & Render

### 1. Push to GitHub
```bash
cd benne-story
git init
git add .
git commit -m "Initial commit: BENNE STORY QR Table Ordering & Kitchen Dashboard"
git branch -M main
git remote add origin https://github.com/<your-username>/benne-story.git
git push -u origin main
```

### 2. Deploy as a Render Web Service
1. Sign in to [Render](https://render.com) and click **New + → Web Service**.
2. Connect your `benne-story` GitHub repository.
3. Configure the service:
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Add **Environment Variables** in Render's Dashboard:
   - `ADMIN_PIN`: Your chosen 4-digit kitchen PIN (e.g., `9999` or custom PIN)
   - `GST_PERCENT`: `5`
5. Click **Create Web Service**. Render automatically injects `PORT` and serves your live HTTPS URL (e.g. `https://benne-story.onrender.com`).
6. Open `https://benne-story.onrender.com/admin`, navigate to **Table QR Generator (1–15)**, verify the Base Ordering URL matches your Render domain, and print or download the QR codes for each table!
