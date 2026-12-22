# Saffron Lane

A full-stack restaurant web application for **Saffron Lane** — featuring a pure-vegetarian customer experience, live table reservations, guest accounts, and a protected **House Console** admin panel backed by Node.js, Express, and MongoDB.

## Documentation

- [PRD](PRD.md) — Product vision, target users, and functional requirements
- [Architecture](ARCHITECTURE.md) — System design, data models, auth flow, and API overview
- [Design System](DESIGN.md) — Color palette, typography, layout, and component states
- [Rules & Conventions](RULES.md) — Security, backend, frontend, and deployment rules
- [Memory](MEMORY.md) — Key decisions, solved gotchas, and project context
- [Tasks](TASKS.md) — Completed work, deployment checklist, and backlog
- [Deployment Guide](DEPLOYMENT.md) — Production setup for MongoDB Atlas, backend, and frontend

---

## Features

### Customer Site
- **Showcase Landing Page**: Hero section, Offerings, Philosophy/About, Gallery (`Inside the House` & `/explore-gallery`), Testimonials, and Contact section.
- **Live Menu (`/explore-more`)**: Fetches dishes directly from MongoDB by category (`Starters`, `Mains`, `Desserts`, `Tea & Elixirs`), respects admin ordering, and automatically hides dishes marked hidden.
- **Table Reservations (`/reservation`)**:
  - Displays live **announcement**, **closing note**, and **remaining seat availability** for the selected date from Admin Settings.
  - Server-side overbooking protection returns clear conflict errors when requested seats exceed nightly capacity.
- **Guest Account & Profile (`/auth`, `/profile`)**:
  - Register/login with JWT authentication.
  - Edit profile (name, email, phone), change password (bcrypt hashed), view reservation history, and cancel `Pending` / `Confirmed` bookings.
- **Write to Us (`/write-to-us`, `/contact`)**: Saves guest inquiries to MongoDB so they appear live in the Admin Dashboard's Recent Activity (with optional Web3Forms email forwarding).

### Admin House Console (`/admin-xyz`)
- Protected by JWT role verification (`role: 'admin'`) on both frontend routes and backend API middleware.
- **Dashboard (`/admin-xyz/dashboard`)**:
  - Live clickable stat cards: **Reservations**, **Upcoming**, **Covers Today**, and **Dishes**.
  - Live **Recent Activity** feed combining bookings and guest messages, with refresh, mark read/unread, and delete actions.
- **Reservations (`/admin-xyz/reservations`)**: Filter tabs (`ALL`, `TODAY`, `UPCOMING`, `PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`) with live counts, chef notes, status updates, and delete support.
- **Menu Manager (`/admin-xyz/menu`)**: Add, edit, reorder, hide/show, and delete dishes with category counts and inline feedback.
- **Settings (`/admin-xyz/settings`)**:
  - Configure **Nightly Seat Capacity**, **First Seating**, **Closing Note**, and guest **Announcement** (persisted in MongoDB).
  - Change the admin password securely (stored as a bcrypt hash in MongoDB, overriding `ADMIN_PASS` from `.env`).

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Frontend | React 19, Vite 8, React Router DOM 7, React Scroll |
| Backend | Node.js, Express 5, Mongoose 9 |
| Database | MongoDB (Atlas or local) |
| Auth & Security | JWT (`jsonwebtoken`), `bcryptjs`, CORS allowlist |

---

## Project Structure

```text
saffron-Lane/
├── backend/
│   ├── models/
│   │   ├── MenuItem.js
│   │   ├── Message.js
│   │   ├── Reservation.js
│   │   ├── Settings.js
│   │   └── User.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   ├── _redirects
│   │   └── favicon.png
│   ├── src/
│   │   ├── admin/Components/
│   │   │   ├── AdminLayout/
│   │   │   ├── AdminLogin/
│   │   │   ├── Dashboard/
│   │   │   ├── MenuManager/
│   │   │   ├── Reservations/
│   │   │   ├── Settings/
│   │   │   └── AdminProtectedRoute.jsx
│   │   ├── config/
│   │   │   └── api.js
│   │   ├── user/Components/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── API.md
├── DEPLOYMENT.md
└── README.md
```

---

## Local Development

### Prerequisites
- Node.js 18+
- MongoDB Atlas cluster or local MongoDB instance

### 1. Backend setup
```bash
cd backend
npm install
```

Create `backend/.env` based on `backend/.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_random_secret
ADMIN_USER=admin@yourdomain.com
ADMIN_PASS=your_strong_password
ALLOWED_ORIGINS=http://localhost:5173
```

Start the backend server:
```bash
npm run dev
```

The server waits for MongoDB to connect before listening on `http://localhost:5000`.

### 2. Frontend setup
```bash
cd frontend
npm install
npm run dev
```

*(Optionally create `frontend/.env` with `VITE_API_URL=http://localhost:5000` and `VITE_WEB3FORMS_ACCESS_KEY=...` — see `frontend/.env.example`. When `VITE_API_URL` is omitted locally, `frontend/src/config/api.js` defaults to `http://localhost:5000`.)*

Open the app at `http://localhost:5173`.

---

## Key Routes

### Customer Routes
- `/` — Home page
- `/explore-more` — Live menu
- `/explore-gallery` — Gallery
- `/reservation` — Table reservation form
- `/write-to-us` / `/contact` — Contact / inquiry form
- `/auth` — Guest sign in / sign up
- `/profile` — Guest profile & reservation history

### Admin Routes
- `/admin-xyz/login` — Admin login (`ADMIN_USER` / `ADMIN_PASS`)
- `/admin-xyz` or `/admin-xyz/dashboard` — Overview stats & Recent Activity
- `/admin-xyz/reservations` — Reservation management
- `/admin-xyz/menu` — Menu manager
- `/admin-xyz/settings` — House settings & admin password update

*(Unknown paths redirect to `/`.)*

---

## Scripts

| Directory | Command | Description |
| :--- | :--- | :--- |
| `backend/` | `npm run dev` | Start Express API with nodemon |
| `backend/` | `npm start` | Start Express API with node |
| `frontend/` | `npm run dev` | Start Vite dev server |
| `frontend/` | `npm run build` | Build production bundle into `frontend/dist` |
| `frontend/` | `npm run preview` | Preview the production build locally |
