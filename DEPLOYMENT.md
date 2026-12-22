# Saffron Lane — Deployment Guide

This repository consists of two deployable parts:
- **`backend/`** — Express + Mongoose API server
- **`frontend/`** — React + Vite single-page application (SPA)

---

## 1. Database (MongoDB Atlas)

1. Create a MongoDB Atlas cluster and database user with read/write access.
2. Under **Network Access**, allow your backend host's outbound IP addresses (or `0.0.0.0/0` if your host uses dynamic IPs).
3. Copy the connection string (`mongodb+srv://...`) for `MONGO_URI`.

---

## 2. Backend Deployment (Render / Railway / Fly)

- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`

### Required Environment Variables
See `backend/.env.example`:

| Variable | Example / Notes |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `PORT` | `5000` *(or let the host inject it)* |
| `MONGO_URI` | Your MongoDB Atlas SRV URI |
| `JWT_SECRET` | Strong random 64-character secret |
| `ADMIN_USER` | Valid email address for `/admin-xyz/login` |
| `ADMIN_PASS` | Strong initial admin password |
| `ALLOWED_ORIGINS` | Exact frontend origin(s), comma-separated, **no trailing slash** (e.g. `https://saffronlane.vercel.app`) |
| `USE_GOOGLE_DNS` | `false` *(set `true` only if the host cannot resolve MongoDB SRV DNS records)* |

> **Generate a strong `JWT_SECRET`:**
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
> ```

> **Note:** Changing the admin password later in **Admin → Settings → Security** stores a bcrypt hash in MongoDB, which takes precedence over `ADMIN_PASS` from environment variables.

---

## 3. Frontend Deployment (Vercel / Netlify)

- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

SPA routing rewrites are already included:
- **Vercel:** `frontend/vercel.json`
- **Netlify / Render Static Sites:** `frontend/public/_redirects`

### Environment Variables
See `frontend/.env.example`:

| Variable | Example / Notes |
| :--- | :--- |
| `VITE_API_URL` | Exact deployed backend URL, **no trailing slash** (e.g. `https://saffron-lane-api.onrender.com`) |
| `VITE_WEB3FORMS_ACCESS_KEY` | *(Optional)* Web3Forms access key for email copies of "Write to Us" messages |

> Because Vite embeds `VITE_*` variables at build time, **redeploy the frontend** whenever you change `VITE_API_URL`.

---

## 4. Post-Deployment Smoke Test

1. Visit `/explore-more` and **refresh the page** directly — verify no 404 and menu dishes load from MongoDB.
2. Open `/auth`, create a guest account (with phone number), and open `/profile`.
3. Update profile details and refresh to confirm persistence.
4. Submit a test reservation on `/reservation` — verify seat availability decrements.
5. Submit a test inquiry on `/write-to-us`.
6. Open `/admin-xyz/login`, sign in with `ADMIN_USER` / `ADMIN_PASS`:
   - Confirm **Reservations**, **Upcoming**, **Covers Today**, and **Dishes** show live numbers.
   - Confirm the test booking and message appear in **Recent Activity**.
   - Test **Settings** (update announcement and confirm it appears on `/reservation`).
   - Delete the test reservation and test message.

---

## 5. Recommended Follow-Ups

- **Media optimization:** `frontend/src/user/assets/Restro-video.mp4` (~22.7 MB) and several images (~1.5–2.8 MB each) are large. Compressing them or hosting the video on a CDN will improve initial load time.
- **Rate limiting:** Consider adding `express-rate-limit` on `/api/auth/login`, `/api/reservations`, and `/api/messages`.
