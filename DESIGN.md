# Saffron Lane — Design System

## 1. Visual Identity & Tone

Saffron Lane uses a warm, candlelit **dark-and-gold fine-dining** aesthetic across both the customer website and the Admin House Console.

- High-contrast warm ivory typography over espresso/charcoal backgrounds.
- Subtle hairline gold borders (`rgba(201, 147, 59, 0.2)`) instead of heavy shadows.
- Generous spacing, uppercase tracked labels, and italic serif accents.

---

## 2. Color Palette

| Role | Value | Usage |
| :--- | :--- | :--- |
| Primary Background (Deep) | `#0a0704` | Admin shell, hero overlays, page base |
| Surface Background | `#0f0a06` | Admin sidebar, auth/profile pages, modal dialogs, dropdowns |
| Global Body Ground | `#110803` | `index.css` root canvas |
| Primary Gold Accent | `#f9a200` | Headings italics, stat numbers, primary buttons, prices, active highlights |
| Muted Gold Accent | `#c9933b` | Subtitles, nav active states, icons, borders, secondary labels |
| Gold Hairline Border | `rgba(201, 147, 59, 0.2)` | Cards, table containers, input underlines, dividers |
| Primary Text | `#f7f3ed` | Titles, table values, input text, guest names |
| Secondary / Label Text | `#a09d98` | Descriptions, inactive nav links, form labels |
| Muted Meta Text | `#857f78` | Timestamps, phone/email metadata, empty states |
| Status — Success / Confirmed | `#2ecc71` | Confirmation banners, `Confirmed` status badge |
| Status — Error / Cancelled | `#ff6b6b` / `#c93b3b` / `#dc3545` | Error banners, delete actions, `Cancelled` badge |

---

## 3. Typography

| Font Family | Role | Typical Style |
| :--- | :--- | :--- |
| `Cinzel` | Brand mark, eyebrows, tabs, labels, table headers, nav links | Uppercase, `10px–13px`, letter-spacing `1.5px–4px` |
| `Playfair Display` | Display headings, dish names, stat numbers, tasting notes | Regular or italic (`italic` for emphasis like *managed.* and tasting notes) |
| `Plus Jakarta Sans` | Body copy, form inputs, buttons, metadata, feedback messages | Clean sans-serif, `12px–16px` |
| `Outfit` | Global reset fallback in `index.css` | Base fallback |

---

## 4. Layout Patterns

- **Customer Site**: Full-bleed hero with dark vertical gradient overlays, centered content containers, sticky translucent dark navbar (`Navbar.css`), and multi-column footer.
- **Admin House Console**:
  - Locked `100vh` flex container with fixed `250px` left sidebar (`#0f0a06`) and scrollable main panel (`#0a0704 → #110b06`).
  - Collapse behavior at `max-width: 900px` turns the sidebar into a wrapping horizontal header bar.
  - Stat grid uses `4` columns on desktop, `2` columns at `<= 1100px`, and `1` column at `<= 600px`.
- **Forms & Modals**:
  - Minimal bottom-border-only inputs (`border-bottom: 1px solid rgba(201, 147, 59, 0.2)`) transitioning to `#f9a200` on focus.
  - Full-box bordered `textarea` inputs and dark dropdown `<option>` backgrounds (`#0f0a06`).
  - Feedback banners (`.admin-feedback-banner`, `.profile-feedback`, `.reset-message`) use tinted backgrounds with matching 1px borders.

---

## 5. Interactive States & Components

- **Buttons**:
  - Primary solid gold (`.btn-gold`, `.settings-save-btn`, `.btn-save-dish`)
  - Secondary outlined gold (`.btn-outline-gold`, `.dashboard-refresh-btn`, `.btn-cancel-dish`)
  - Destructive subtle red outline (`.btn-delete`, `.res-delete-btn`, `.activity-delete-btn`, `.history-cancel-btn`)
- **Cards**: Dashboard stat cards lift slightly (`translateY(-2px)`) with brighter gold border (`rgba(249, 162, 0, 0.65)`) on hover/focus.
- **Status Badges**: Bordered uppercase `Cinzel` pills tinted by state (`Pending` gold, `Confirmed` green, `Completed` muted gray, `Cancelled` red).
