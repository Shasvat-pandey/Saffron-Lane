# Saffron Lane — Project Memory & Context

A living record of key architectural decisions, solved issues, and important gotchas for future development sessions.

---

## Key Decisions

- **Admin Panel URL**: Mounted under `/admin-xyz` (unlinked from customer navigation). Login is at `/admin-xyz/login`.
- **Admin Password Persistence**: Initial admin credentials come from `ADMIN_USER` / `ADMIN_PASS` in `backend/.env`. Once changed inside **Admin → Settings → Security**, a bcrypt hash is saved in MongoDB (`Settings.adminPasswordHash`, `select: false`) and takes precedence over `.env`.
- **Centralized API URL**: All frontend fetches import `API_BASE_URL` from `frontend/src/config/api.js` (`VITE_API_URL` in production, `http://localhost:5000` fallback locally).
- **Local Date Comparison**: Dashboard and Reservation availability use **local** `YYYY-MM-DD` (not `toISOString().split('T')[0]`) so timezones ahead of UTC (e.g., IST `+05:30`) do not shift dates between midnight and 05:30 AM.
- **Case-Insensitive Emails**: User login, profile email uniqueness, and reservation history matching compare emails case-insensitively (existing bookings may contain capitalized emails like `Shasvat@gmail.com`).
- **Write to Us Persistence**: Submissions always save to MongoDB via `POST /api/messages` so they appear in Admin Dashboard Recent Activity. Web3Forms email forwarding runs only if `VITE_WEB3FORMS_ACCESS_KEY` is configured.
- **Google OAuth Button Removed**: `@react-oauth/google` remains in `frontend/package.json`, but the unwired `CONTINUE WITH GOOGLE` button was removed from `Auth.jsx` until real OAuth client ID + backend verification are configured.

---

## Gotchas & Solved Issues

- **MongoDB Startup Race (`500 Error fetching reservations`)**: Previously `app.listen()` ran before `mongoose.connect()` resolved. Fixed by calling `app.listen()` inside `mongoose.connect().then(...)` and logging route errors via `console.error`.
- **DNS Override on Cloud Hosts**: `dns.setServers(["8.8.8.8", "8.8.4.4"])` is gated to `NODE_ENV !== 'production'` or `USE_GOOGLE_DNS === 'true'` so local Windows dev resolves Atlas SRV records without breaking cloud DNS.
- **React Router v7 `<Link state>`**: In v7, `state` must be passed as a separate prop (`<Link to="/auth" state={{ from: ... }}>`), not nested inside `to={{ pathname, state }}`.
- **Sign-Out Cleanup**: Both `Navbar.jsx` and `Profile.jsx` clear both `saffron_user` and `saffron_token`. Admin `AdminLayout.jsx` redirects Sign Out to `/admin-xyz/login`.
- **No Unwired Hardcoded Admin Data**: All 4 admin pages (Dashboard cards & Recent Activity, Reservations, Menu Manager, Settings) and customer `/profile` are backed by live MongoDB data.

---

## Known Technical Debt

- `frontend/src/user/assets/Restro-video.mp4` is **22.69 MB** and several JPGs are **1.5–2.8 MB** (including `logo.png` at ~1.5 MB).
- No rate limiting middleware on `/api/auth/login`, `/api/reservations`, or `/api/messages` yet.
- `frontend/package.json` has `eslint` installed, but no `"lint"` npm script.
- `@react-oauth/google` is installed in `frontend/package.json` but unused.
- `backend/.env` is properly ignored by `.gitignore`; `JWT_SECRET` and `ADMIN_PASS` should be replaced with strong production values in hosting dashboards.

---

## Environment Reference

- **Backend**: `backend/.env.example` (`PORT`, `NODE_ENV`, `MONGO_URI`, `JWT_SECRET`, `ADMIN_USER`, `ADMIN_PASS`, `ALLOWED_ORIGINS`, `USE_GOOGLE_DNS`)
- **Frontend**: `frontend/.env.example` (`VITE_API_URL`, `VITE_WEB3FORMS_ACCESS_KEY`)
- **SPA Rewrites**: `frontend/vercel.json` (Vercel) and `frontend/public/_redirects` (Netlify/Render)
