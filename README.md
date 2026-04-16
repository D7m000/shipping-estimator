# Logistics Excellence — Shipping Estimator

## Quick Start

```bash
npm install
npm run dev

```

---

## Accounts

### Demo Login
| Email | Password |
|---|---|
| admin@logistics.com | admin123 |
| demo@logistics.com  | demo     |

### Create New Account
Go to `/register` or click "Create Account" on the login page.
All accounts are saved in **localStorage** (key: `le_users`).

---

## What's Fixed in This Version

### 1. Sign-Up Page (`/register`)
- Full registration form: name, company (optional), email, password, confirm password
- Client-side validation: min 6 chars, passwords match, duplicate email check
- Accounts stored in `localStorage` under `le_users`
- Animated success state → auto-redirects to login after 2.2 s
- Password visibility toggle
- Linked from login page ("Create Account")

### 2. Language Switch (EN ↔ AR) — Fixed
- `i18n.js` now syncs `html[dir]` and `html[lang]` via `i18n.on('languageChanged')` listener
- Language persisted in `localStorage` and applied immediately on app load
- Every page, the sidebar, footer, notifications, and all error messages are fully translated
- `dir="rtl"` causes layout to flip correctly (sidebar, nav, inputs use `insetInlineStart/End`)

### 3. Track Page — Fixed (Stale Closure Bug)
**Root cause:** `doSearch` was using the `query` state variable captured at component render time. When called from `useEffect` or the demo-number buttons, it read the *old* value.

**Fix:** A `queryRef` ref always mirrors the latest `query` state. `doSearch` always receives the value as an explicit argument — it never relies on the closure. The "not found" message now shows correctly in both Arabic and English.

---

## Tracking Demo Numbers

| Number | Status |
|---|---|
| `LX-8892-NY` | In Transit |
| `LX-4401-DXB` | Delayed (Customs Hold) |
| `LX-1120-BER` | Delivered |

---

## File Upload

Drop `sample-shipments.csv` onto the Upload tab to test batch import.

---
