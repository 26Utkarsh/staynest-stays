# StayNest — Full-Stack Vacation Rental & Booking Platform (MERN + Razorpay)

StayNest is an end-to-end, production-grade Airbnb-inspired property rental and booking platform built with **React, TypeScript, Tailwind CSS, Node.js, Express, MongoDB, and Razorpay**.

Featuring high-contrast **Night Mode (OLED Black)** & **Light Mode**, hardware-accelerated **3D Spatial Interactions**, interactive **Date-Range Calendar Booking**, **Group Split-Pay**, **Guest Price Negotiations (Make an Offer)**, and **3D Flippable Boarding Pass Receipts**.

---

## Key Features

- **Dual-Theme System (Night Mode & Light Mode):**
  - Instant zero-flicker theme booting via localStorage persistence.
  - Pure OLED black (`#000000`) canvas with `#0A0A0A` elevated cards, `#1F1F1F` hairline borders, and `#006EFE` electric blue accent in Night Mode.
  - Crisp white canvas with `#FF385C` coral accent in Light Mode.
  - Powered by **Geist** and **Geist Mono** typography.
- **Hardware-Accelerated 3D Interactions:**
  - Pointer-aware 3D perspective tilt cards with specular sheen (`preserve-3d`, `perspective: 1000px`).
  - Interactive 3D flippable boarding pass (`perspective: 1400px`, `rotateY(180deg)`) with passenger pass, door code, and barcode/QR verification.
  - 3D modal scale-in transitions with hardware GPU acceleration.
- **Visual Date-Range Calendar (`DayPicker`):**
  - Fully interactive check-in / check-out date-range picker.
  - Unavailable and booked dates crossed out with strikethrough styling and disabled matchers.
  - Real-time dynamic INR quote breakdown (nightly subtotal, cleaning fee, and platform service fee).
- **Group Split-Pay System:**
  - Allows booking groups to divide total reservation costs across 2+ travelers.
  - Generates unique shareable payment tokens (`/split-pay/:shareToken`).
  - Real-time group progress tracking and individual settlement verification.
- **Dynamic Price Negotiation ("Make an Offer"):**
  - Propose custom nightly rates on open dates.
  - Automated instant acceptance when offers meet the host's minimum threshold.
  - Host dashboard controls to accept, decline, or send counter-offers.
- **Razorpay Sandbox Integration:**
  - Zero-key simulated mock checkout sheet for instant local testing.
  - Switchable to live Razorpay Test/Live keys via environment variables.
- **Cross-Platform Responsive Engineering:**
  - Optimized for **Windows, macOS, iOS, Android, tablets, and mobile phones**.
  - Horizontal swipeable photo carousels on mobile viewports.
  - Fixed glassmorphic bottom reserve action bar on smaller devices.
  - Enforced 44px minimum touch targets and iOS auto-zoom prevention (`16px` mobile font sizing).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Date-fns, React Day Picker |
| **Backend** | Node.js, Express, TypeScript, Zod Validation, JWT Authentication, Bcrypt.js |
| **Database** | MongoDB / Mongoose (automatic In-Memory MongoDB instance for zero-config local dev) |
| **Payments** | Razorpay SDK + Built-in Sandbox Mock Payment Sheet |
| **Styling & Fonts** | Tailwind CSS v3 (class-based dark mode), Geist & Geist Mono (Google Fonts) |

---

## Quick Start

### 1. Install Dependencies
Install packages for the root project, backend server, and frontend client:
```bash
npm run install:all
```

### 2. Run the Development Servers
Launch both the Express backend API (port `5000`) and Vite frontend dev server (port `5173`):
```bash
npm run dev
```

- **Frontend Client:** http://localhost:5173
- **Backend API:** http://localhost:5000/api/health

### 3. Build for Production
Verify TypeScript compilation and generate optimized bundles:
```bash
npm run build
```

---

## Zero-Config In-Memory Database & Mock Payments

- **In-Memory MongoDB:** When `MONGO_URI=memory` in `server/.env`, the server automatically starts an embedded MongoDB instance and seeds sample listings and demo accounts upon startup.
- **Simulated Checkout:** When `RAZORPAY_KEY_ID=mock` in `server/.env`, bookings launch a simulated Razorpay payment modal with zero external API credentials required.

---

## Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Demo Guest** | `guest@demo.com` | `password123` |
| **Demo Host** | `host@demo.com` | `password123` |

---

## License
MIT License. Built with ❤️ for vacationers and property hosts worldwide.
