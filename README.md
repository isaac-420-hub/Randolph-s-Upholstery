# Randolph's Upholstery & Interiors

## Project Overview

This project is an **unofficial concept redesign** of the website for Randolph's Upholstery & Interiors, a family-run furniture upholstery and antique restoration workshop operating out of Whitman, Massachusetts since 1973.

The site focuses on:

- Furniture upholstery and antique restoration services
- Fabric selection through an interactive Fabric Finder
- A fabric yardage estimator with real-world test cases
- A four-step free estimate request workflow
- A before/after transformation gallery with comparison sliders
- Clear, accessible contact and opening-hours information

This is a **concept design prepared for demonstration purposes**. It is **not** the official Randolph's Upholstery & Interiors website, and none of the stock photographs shown represent actual customer projects, employees, or the business premises.

---

## Live Website

[Live Website URL]

> Replace the placeholder above with the final deployed URL once the project is published (GitHub Pages, Vercel, Netlify, or Cloudflare Pages).

---

## GitHub Repository

[GitHub Repository URL]

> Replace the placeholder above with the actual repository URL once pushed.

---

## Technology Stack

| Technology | Version | Purpose |
|---|---|---|
| **Next.js** | 16 | React framework with static export |
| **React** | 19 | UI library |
| **TypeScript** | 5.6 | Type safety |
| **Tailwind CSS** | 4 | Utility-first styling (PostCSS) |
| **Google Fonts** | — | Playfair Display & Inter |

The project runs entirely in the browser with **no backend, no APIs, no payment processing, no database, and no external AI services**. All form submissions, yardage calculations, and filter states are handled client-side.

---

## Website Pages

| Route | Page | Description |
|---|---|---|
| `/` | Home | Hero, services, before/after, fabric intro, how-it-works preview, reviews placeholders, final CTA |
| `/services` | Services | Six independent service sections with jump navigation and scroll-spy |
| `/how-it-works` | How It Works | Eight-step restoration timeline, fabric selection, pickup & delivery |
| `/fabrics` | Fabrics | Fabric Finder with filters + Yardage Estimator |
| `/gallery` | Gallery | Category-filtered before/after grid with accessible lightbox |
| `/our-story` | Our Story | Business timeline (1973 → Today), early training, Randy & Elaine |
| `/free-estimate` | Free Estimate | Four-step browser-only request form with photo uploads |
| `/contact` | Contact | Address, phones, email, shop hours, Google Maps embed, contact form |
| `/*` | 404 | Custom furniture-themed not-found page |

All navigation uses real Next.js routes — no anchor-only (`#`) links for cross-page navigation.

---

## Key Features

### Navigation & Layout
- Responsive sticky header with logo, full navigation menu, live Open Now / Closed badge, phone number, and Free Estimate CTA
- Mobile hamburger menu with full keyboard accessibility (Escape to close, Tab trapping, focus restore)
- Fixed mobile bottom action bar (Call / Free Estimate / Directions) that never covers the footer disclaimer
- Scroll-spy jump navigation on multi-section pages (Services, Fabrics)

### Open Now / Closed Status
- Live status badge calculated with `Intl.DateTimeFormat({ timeZone: "America/New_York" })` — never manual offsets
- Correct behavior when viewed from any time zone (verified with Chrome Sensors → Tokyo)
- Saturday-after-3pm correctly jumps to Tuesday's opening (skips Sunday + Monday)
- Single shared implementation used in header, hero, contact, footer, and hours sections

### Interactive Components
- Before/after comparison slider with mouse, touch, and keyboard (native `<input type="range">`) support
- Custom accessible `<Select>` listbox replacing native `<select>` for filter dropdowns (animated, keyboard-navigable, chevron contained)
- Fabric Finder with filter-by-style, filter-by-use, shareable URL query parameters (`?style=...&use=...`), back/forward browser history support, live result count with `aria-live`, empty-state UI, and Clear Filters
- Fabric Yardage Estimator: multi-piece, stepper quantities, large-pattern +20% toggle, round-up-to-next-half-yard logic, prefill handoff to Free Estimate via query params + localStorage
- Gallery category filter with shareable URL params and accessible lightbox (Escape to close, backdrop click to close, focus restoration to trigger element)

### Forms & Data Persistence
- Four-step Free Estimate form (Furniture → Photos → Fabric & Collection → Contact & Summary) with per-step validation
- Contact form with name, email, 10-digit phone, and message (≤1,000 chars) fields
- `localStorage` draft persistence — entered text and selections survive page reload
- Uploaded photos **never** persist (browser security) — a clear notice reminds users to re-add them
- Start Over / Reset buttons clear drafts and reset state
- Both forms are explicitly labelled as **concept previews** that do not transmit data

### Accessibility
- Semantic HTML throughout (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<figure>`, `<dl>`, `<ol>`)
- One `<h1>` per page, logical heading hierarchy
- Skip-to-content link
- Visible `:focus-visible` outlines on every interactive element
- All form inputs labelled with `<label htmlFor>` and linked via `aria-describedby` for errors
- `aria-invalid`, `aria-live="polite"` for counters, `aria-expanded` for menus and accordions
- `prefers-reduced-motion` respected — all animations disabled when requested

### SEO & Metadata
- Unique per-page `<title>` and `<meta name="description">` via Next.js Metadata API
- Open Graph tags on every page
- Canonical URLs
- `LocalBusiness` JSON-LD structured data (address, phone, email, geo, openingHoursSpecification)
- Favicon
- Sitemap and robots configuration prepared for production build

### Design System
- Tufted dark theme: `#241C18` base with diamond seam pattern + velvet-button dots
- Project palette: Burgundy `#7A1F2B`, Walnut `#6B4A32`, Brass `#B98A3E`, Linen `#FAF6EF`, Dark `#2A2422`
- Playfair Display (serif headings) + Inter (body text)
- SVG-only iconography — no emoji anywhere in the codebase
- Glass-card surfaces with brass borders and backdrop-blur
- Scroll-triggered reveal animations with IntersectionObserver

---

## Fabric Yardage Calculator

The Yardage Estimator on the `/fabrics` page uses the following **example** quantities per the brief:

| Furniture piece | Example yards |
|---|---|
| Sofa | 14 |
| Loveseat | 10 |
| Wing Chair | 7 |
| Dining Chair Seat | 0.75 |
| Ottoman | 2 |

### Calculation rules

1. Each piece's yardage is multiplied by its quantity and summed.
2. If the user enables **"My fabric has a large pattern"**, the total is multiplied by **1.2** (+20%).
3. The result is **rounded up to the next half yard**: `Math.ceil(total * 2) / 2`.

### Required test cases (built into the seeded state)

| Case | Input | Calculation | Result |
|---|---|---|---|
| Test 1 | 1 sofa + 1 wing chair, no pattern | 14 + 7 = 21 | **21 yards** |
| Test 2 | 1 sofa + 1 wing chair, large pattern | 21 × 1.2 = 25.2 → round up | **25.5 yards** |
| Test 3 | 6 dining chair seats, no pattern | 6 × 0.75 = 4.5 | **4.5 yards** (not 5) |

**Important:** The estimator displays the exact disclaimer:

> *Example only – the shop will measure your furniture and confirm*

The calculator provides **illustrative examples only** and must not be treated as a guaranteed measurement. Actual yardage depends on piece style, fabric width, pattern repeat, seam allowances, and other factors — all of which the shop confirms in person.

---

## Free Estimate Form

The four-step estimate request on `/free-estimate` is fully browser-side:

### Step 1 — Furniture Details
- Select piece type (Sofa, Loveseat, Wing Chair, Dining Chair, Ottoman, Cushions, Boat Seat, Other)
- Quantity stepper (1–20)
- Multi-select condition chips (Fabric worn, Cushions flat, Springs or frame damaged)
- "Add another piece" button — up to 5 pieces, each removable

### Step 2 — Photos
- Upload up to **5 photographs**
- Accepted formats: JPG, PNG, WebP
- Max **8 MB** per file
- Live previews with file size and per-photo remove buttons
- Explicit error messages for unsupported formats, oversized files, and exceeding the 5-image limit
- Drag & drop supported

### Step 3 — Fabric & Collection Options
- Fabric choice: *I have my own fabric* / *I need help choosing* / *I want to select from the Fabric Finder*
- Collection: *Drop-off* or *Pickup*
- If pickup is selected, a **valid 5-digit US ZIP code** is required
- Additional notes field with live character counter (max 300 characters)

### Step 4 — Contact & Summary
- Full name (required)
- Email (required, validated)
- US phone (exactly 10 digits required)
- Full summary of steps 1–3 displayed for review
- Submit shows the exact message: **"This is a request only – the shop will contact you"**

### Persistence behavior
- All text inputs and selections are saved to `localStorage` under key `rui-estimate-draft`
- Drafts are restored on page reload with a visible notice
- **Uploaded photos are NOT persisted** — this is a browser security limitation, and the notice tells users to add them again
- Start Over button clears the draft and resets all state

---

## Frontend-Only Limitations

This project is intentionally **frontend-only**. The following capabilities are **not** implemented and will not be implemented in this concept:

- ❌ No backend server
- ❌ No database
- ❌ No email sending — forms do not transmit anything
- ❌ No payment processing
- ❌ No external AI services
- ❌ No third-party APIs (except Google Fonts and the Google Maps embed, which are permitted by the brief)
- ❌ No user accounts or authentication
- ❌ No analytics or tracking
- ❌ No server-side form handling

Form submissions display a **local confirmation panel** with the submitted data, and the interface clearly informs users that nothing has been transmitted. In the live, production website these forms would be wired to a secure backend.

The website is a **concept design** and is **not** the official Randolph's Upholstery & Interiors website.

---

## Project Structure
