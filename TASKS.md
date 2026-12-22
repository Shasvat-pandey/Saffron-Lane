# Saffron Lane — Tasks

## Completed

- [x] Build customer landing site (Hero, Offerings, Philosophy, Gallery, Testimonials, Contact)
- [x] Build live menu page (`/explore-more`) connected to MongoDB
- [x] Implement guest authentication (`/auth`) with bcrypt + JWT
- [x] Build admin House Console (`/admin-xyz`) with role-protected routes and `verifyAdmin` middleware
- [x] Make all 4 Dashboard stat cards (`RESERVATIONS`, `UPCOMING`, `COVERS TODAY`, `DISHES`) live and clickable
- [x] Connect Dashboard **Recent Activity** to live reservations and guest messages with mark read/unread and delete
- [x] Upgrade Reservations page with `TODAY` / `UPCOMING` tabs, live counts, chef notes, status badges, and delete
- [x] Upgrade Menu Manager with loading state, category counts, validation, and inline feedback
- [x] Connect Admin Settings (`THE HOUSE` & `SECURITY` password change) to MongoDB (`Settings` model)
- [x] Wire live announcements, closing note, and seat availability into `/reservation`
- [x] Save "Write to Us" inquiries to MongoDB (`Message` model) with optional Web3Forms forwarding
- [x] Wire customer `/profile` page (Edit Profile, Change Password, Reservation History, Cancel Booking)
- [x] Fix MongoDB startup race (`app.listen()` waits for `mongoose.connect()`)
- [x] Centralize `API_BASE_URL` via `VITE_API_URL` across all frontend files
- [x] Restrict production CORS via `ALLOWED_ORIGINS` and gate DNS override to dev / env flag
- [x] Add server-side reservation capacity validation (`409 Conflict`)
- [x] Fix Navbar sign-out token cleanup and React Router v7 `<Link state>` usage
- [x] Add fallback `*` route in `App.jsx` and remove unwired Google Sign-In button
- [x] Add `vercel.json`, `public/_redirects`, and `.env.example` templates
- [x] Commit and push deployment-ready codebase (`dcde47f`)

---

## Up Next (Deployment & Hardening)

- [ ] Set production environment variables on backend host (`NODE_ENV`, `MONGO_URI`, strong 64-char `JWT_SECRET`, `ADMIN_USER`, strong `ADMIN_PASS`, `ALLOWED_ORIGINS`)
- [ ] Set `VITE_API_URL` on frontend host and trigger production deploy
- [ ] Run post-deploy smoke test (see [DEPLOYMENT.md](DEPLOYMENT.md))
- [ ] Commit and push documentation files (`README.md`, `ARCHITECTURE.md`, `DESIGN.md`, `MEMORY.md`, `PRD.md`, `RULES.md`, `TASKS.md`, `DEPLOYMENT.md`)

---

## Backlog / Nice-to-Have

- [ ] Compress `Restro-video.mp4` (22.69 MB) and large JPG/PNG assets or move video to a CDN
- [ ] Add `express-rate-limit` on `/api/auth/login`, `/api/reservations`, and `/api/messages`
- [ ] Add `"lint": "eslint ."` script to `frontend/package.json`
- [ ] Remove unused `@react-oauth/google` dependency (or implement verified Google OAuth)
- [ ] Add email/SMS booking confirmation notifications
- [ ] Add reservation time-slot specific capacity limits (currently nightly total capacity)
- [ ] Add automated backend/frontend tests
