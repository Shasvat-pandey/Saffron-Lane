# Saffron Lane — Architecture

## 1. High-Level Overview

Saffron Lane is a two-tier full-stack web application:

```mermaid
flowchart LR
    Guest["Guest Browser (Customer SPA)"] --> Frontend["React 19 + Vite Frontend"]
    Admin["Admin Browser (/admin-xyz)"] --> Frontend
    Frontend -->|"REST JSON + Bearer JWT (VITE_API_URL)"| API["Express 5 API Server"]
    API -->|"Mongoose 9 ODM"| DB[("MongoDB")]
    Guest -->|"Optional email copy"| Web3Forms["Web3Forms API"]
```

- **Frontend (`frontend/`)**: Single-page application built with React 19, Vite 8, and React Router DOM 7. Uses `frontend/src/config/api.js` (`API_BASE_URL`) for all API calls.
- **Backend (`backend/`)**: RESTful Express 5 server in `backend/server.js`. Waits for `mongoose.connect()` to succeed before calling `app.listen()`.
- **Database**: MongoDB (Atlas or local) accessed through 5 Mongoose models.

---

## 2. Directory Architecture

```text
saffron-Lane/
├── backend/
│   ├── models/
│   │   ├── MenuItem.js        # Menu dishes, categories, ordering, visibility
│   │   ├── Message.js         # Guest "Write to Us" inquiries & read status
│   │   ├── Reservation.js     # Bookings, guest count, date/time, status enum
│   │   ├── Settings.js        # Singleton house config + optional adminPasswordHash
│   │   └── User.js            # Guest accounts (name, unique email, phone, bcrypt password)
│   ├── .env.example
│   ├── package.json
│   └── server.js              # Express app, middleware, routes, DB bootstrap
└── frontend/
    ├── public/
    │   ├── _redirects         # Netlify / Render SPA rewrite
    │   └── favicon.png
    ├── src/
    │   ├── admin/Components/  # AdminLogin, AdminProtectedRoute, AdminLayout, Dashboard, Reservations, MenuManager, Settings
    │   ├── config/api.js      # Centralized VITE_API_URL export
    │   ├── user/Components/   # Hero, Programs, About, Campus, Testimonials, ExploreMore, ExploreGallery, Contact, Reservation, WriteToUs, Auth, Profile, Navbar, Footer
    │   ├── App.jsx            # Route table + Layout wrapper + fallback redirect
    │   ├── index.css          # Global reset and base theme
    │   └── main.jsx
    ├── vercel.json            # Vercel SPA rewrite
    └── vite.config.js
```

---

## 3. Data Models (MongoDB / Mongoose)

| Model | Key Fields | Constraints / Notes |
| :--- | :--- | :--- |
| `User` | `name`, `email`, `phone`, `password` | `email` unique; `password` stored as bcrypt hash; timestamps enabled |
| `MenuItem` | `category`, `name`, `note`, `price`, `order`, `isHidden` | `category` enum: `Starters`, `Mains`, `Desserts`, `Tea & Elixirs`; sorted by `order` |
| `Reservation` | `name`, `email`, `phone`, `date`, `time`, `guests`, `specialRequests`, `status` | `date` as `YYYY-MM-DD`, `time` as `HH:MM`, `guests >= 1`, `status` enum: `Pending`, `Confirmed`, `Cancelled`, `Completed` |
| `Settings` | `key`, `nightlyCapacity`, `firstSeating`, `closingNote`, `announcement`, `adminPasswordHash` | Singleton (`key: 'default'`); `adminPasswordHash` has `select: false` so it is never returned publicly |
| `Message` | `name`, `phone`, `message`, `isRead` | Powers live "Write to Us" items in Admin Dashboard Recent Activity |

---

## 4. Authentication & Authorization Flow

1. **Guest Auth**: `POST /api/auth/register` or `/api/auth/login` verifies credentials with `bcryptjs` and signs a `7d` JWT containing `{ id, role: 'user' }`.
2. **Admin Auth**: `POST /api/auth/login` checks `ADMIN_USER` and verifies the password against `Settings.adminPasswordHash` (if updated via Settings) or `process.env.ADMIN_PASS` fallback. Signs a `12h` JWT containing `{ role: 'admin' }`.
3. **Middleware (`backend/server.js`)**:
   - `verifyToken`: Validates Bearer JWT and attaches `req.user`.
   - `verifyAdmin`: Runs `verifyToken` and requires `req.user.role === 'admin'`.
4. **Frontend Guard**:
   - `AdminProtectedRoute.jsx` decodes `saffron_token` with `jwt-decode` and checks `role === 'admin'` and expiration before rendering `/admin-xyz/*` routes.
   - `AdminLogin.jsx` rejects non-admin tokens with an explicit error message.
   - `localStorage` keys: `saffron_token` (JWT) and `saffron_user` (user summary JSON).

---

## 5. Key API Surface

| Area | Endpoints | Auth |
| :--- | :--- | :--- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login` | Public |
| User Profile | `GET /api/user/profile`, `PUT /api/user/profile`, `PUT /api/user/password` | User JWT |
| User History | `GET /api/user/reservations`, `PUT /api/user/reservations/:id/cancel` | User JWT |
| Menu | `GET /api/menu` (Public); `POST/PUT/DELETE /api/menu/:id` | Admin JWT |
| Reservations | `GET /api/reservations/availability`, `POST /api/reservations` (Public); `GET /api/reservations`, `PUT /api/reservations/:id/status`, `DELETE /api/reservations/:id` | Admin JWT |
| Settings | `GET /api/settings` (Public); `PUT /api/settings`, `PUT /api/admin/password` | Admin JWT |
| Messages | `POST /api/messages` (Public); `GET /api/messages`, `PUT /api/messages/:id/read`, `DELETE /api/messages/:id` | Admin JWT |

---

## 6. Deployment & Runtime Characteristics

- **CORS**: Allowlist controlled by `ALLOWED_ORIGINS` (comma-separated) in production; permits `http://localhost:5173` / `http://127.0.0.1:5173` in non-production.
- **DNS Override**: `dns.setServers(["8.8.8.8", "8.8.4.4"])` runs only when `NODE_ENV !== 'production'` or `USE_GOOGLE_DNS === 'true'`.
- **Capacity Enforcement**: `POST /api/reservations` queries non-cancelled bookings for the requested `date` against `Settings.nightlyCapacity` and returns `409 Conflict` if capacity is exceeded.
- **SPA Routing**: Handled by `frontend/vercel.json`, `frontend/public/_redirects`, and `<Route path="*" element={<Navigate to="/" replace />} />` in `App.jsx`.
