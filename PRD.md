# Saffron Lane — Product Requirements Document (PRD)

## 1. Product Vision

Provide **Saffron Lane**, a pure-vegetarian fine-dining restaurant, with a refined digital presence where guests can explore the seasonal menu, check live seating availability, book tables, manage their profile, and reach the team — while restaurant staff manage bookings, menu offerings, guest messages, and dining rules from a single protected **House Console**.

---

## 2. Target Users

1. **Guests / Diners**: Browse the menu, reserve tables, submit inquiries, manage their contact details, and review or cancel upcoming bookings.
2. **Restaurant Admin / Front Desk**: Monitor daily operations (covers, upcoming bookings, inquiries), confirm/complete/cancel reservations, curate the live menu, and control nightly capacity and guest announcements.

---

## 3. Core Requirements & Scope

### 3.1 Customer Experience
- **Landing & Brand Showcase (`/`)**: Present Hero, Offerings, Philosophy/About, Gallery (`Inside the House` + `/explore-gallery`), Testimonials, and Contact info.
- **Live Menu (`/explore-more`)**: Display active (non-hidden) dishes grouped by `Starters`, `Mains`, `Desserts`, and `Tea & Elixirs`, ordered as configured by admin.
- **Table Reservations (`/reservation`)**:
  - Show real-time seat availability (`X of Y seats left`) for the chosen date.
  - Display admin-configured announcements and closing notes.
  - Prevent overbooking on the server with clear user-facing feedback.
- **Contact / Write to Us (`/write-to-us`, `/contact`)**: Persist guest messages to MongoDB for admin review (with optional Web3Forms email forwarding).
- **Guest Authentication & Profile (`/auth`, `/profile`)**:
  - Register and sign in securely with email, password, name, and phone.
  - Edit profile details (persisted in DB, synced locally).
  - Change password (minimum 8 characters).
  - View reservation history matched by email and cancel `Pending` / `Confirmed` bookings.

### 3.2 Admin House Console (`/admin-xyz`)
- **Secure Access**: Dedicated login route (`/admin-xyz/login`) enforcing `role === 'admin'` on both UI routes and backend APIs.
- **Dashboard (`/admin-xyz/dashboard`)**:
  - Live clickable KPIs: **Reservations**, **Upcoming**, **Covers Today**, and **Dishes**.
  - Live **Recent Activity** feed combining bookings and guest inquiries with mark-read/unread and delete controls.
- **Reservations Manager (`/admin-xyz/reservations`)**:
  - Filterable views (`ALL`, `TODAY`, `UPCOMING`, `PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`) with counts.
  - View guest contact info and chef notes, update booking statuses, and delete entries.
- **Menu Manager (`/admin-xyz/menu`)**:
  - Create, edit, reorder, hide/show, and delete dishes across all 4 categories with live category counts and inline feedback.
- **Settings (`/admin-xyz/settings`)**:
  - Manage nightly seat capacity, first seating time, closing note, and guest announcement.
  - Update the admin password securely from the console.

---

## 4. Non-Functional Requirements

- **Security**: Hashed passwords (`bcryptjs`), signed JWTs with role separation, restricted production CORS (`ALLOWED_ORIGINS`), and no secrets committed to git.
- **Reliability**: API listens only after MongoDB connects; unknown routes redirect safely; SPA refresh rewrites configured for Vercel/Netlify/Render.
- **Responsiveness**: Fully usable across desktop, tablet, and mobile viewports.

---

## 5. Out of Scope (Current Release)

- Online payments / deposits for reservations
- Table-level floorplan assignment (tracked by nightly seat capacity)
- Automated SMS/WhatsApp notifications
- Google OAuth sign-in (deferred until client ID and server token verification are added)
