# Saffron Lane — Project Rules & Conventions

Follow these rules whenever modifying this repository.

---

## 1. Security & Secrets

- **Never commit `.env` files** or real credentials. Only commit `.env.example` templates with placeholder values.
- **Always protect admin endpoints** in `backend/server.js` with `verifyAdmin` (which checks `req.user.role === 'admin'`), never just `verifyToken`.
- **Never expose sensitive fields** (e.g., `User.password`, `Settings.adminPasswordHash`) in API responses.
- **Restrict production CORS** via `ALLOWED_ORIGINS` (comma-separated, no trailing slashes).

---

## 2. Backend Conventions

- **Start listening only after MongoDB connects** (`mongoose.connect(...).then(() => app.listen(...))`).
- **Always log unexpected `500` errors** server-side with `console.error`.
- **Use `{ new: true, runValidators: true }`** on Mongoose `findByIdAndUpdate` calls to preserve schema enums and min constraints.
- **Enforce reservation capacity server-side** in `POST /api/reservations` — never trust frontend validation alone.
- **Match emails case-insensitively** when looking up users or matching reservations.
- **Gate DNS overrides** (`dns.setServers`) behind `NODE_ENV !== 'production'` or `USE_GOOGLE_DNS === 'true'`.

---

## 3. Frontend Conventions

- **Always use `API_BASE_URL`** from `frontend/src/config/api.js` — never hardcode `http://localhost:5000` in components.
- **Use local `YYYY-MM-DD` date strings** (`getLocalToday()`) for "today" comparisons instead of `new Date().toISOString().split('T')[0]`.
- **Use React Router v7 syntax** for `<Link>` state (`<Link to="/path" state={{ ... }}>`), not v5 object `to={{ pathname, state }}`.
- **Clear both `saffron_user` and `saffron_token`** on every sign-out action.
- **Check `response.ok`** before parsing data into React state and always display clear inline success/error feedback instead of silent failures.
- **Keep theme styling consistent**: `#0a0704` / `#0f0a06` dark grounds, `#f9a200` / `#c9933b` gold accents, `Cinzel` / `Playfair Display` / `Plus Jakarta Sans` typography.

---

## 4. Git & Deployment Rules

- Run `node --check` on modified backend files and `npm run build` in `frontend/` before committing.
- Keep `frontend/vercel.json` and `frontend/public/_redirects` intact for SPA route refreshes.
- After updating `VITE_API_URL` on a hosting provider, **redeploy the frontend** so Vite bakes the new value into `dist/`.
