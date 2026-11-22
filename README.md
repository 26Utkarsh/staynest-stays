<div align="center">

# 🏡 StayNest
### Full-Stack Vacation Rental & Booking Platform (MERN + Razorpay)

An end-to-end, production-grade Airbnb-inspired property rental and booking platform built with **React, TypeScript, Tailwind CSS, Node.js, Express, MongoDB, and Razorpay**.

[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.21-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-In--Memory%20Ready-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Razorpay](https://img.shields.io/badge/Razorpay-Sandbox%20%2B%20Mock-0C2340?logo=razorpay&logoColor=white)](https://razorpay.com/)

[Explore Features](#-key-features) • [Visual Showcase](#-visual-showcase) • [System Architecture](#-system-architecture) • [Workflow](#-application-workflow) • [Quick Start](#-quick-start) • [API Reference](#-api-endpoints)

</div>

---

## 📸 Visual Showcase

### 🌓 Dual-Theme System: OLED Night Mode vs. Light Mode
Switch seamlessly between pure **OLED black (`#000000`)** with electric blue accents (`#006EFE`) and **crisp white** with coral-red accents (`#FF385C`). Zero-flicker reload boot powered by custom CSS theme tokens and Geist typography.

| OLED Night Mode (Default) | Light Mode |
| :---: | :---: |
| <img src="docs/screenshots/01_dark_mode_home.png" alt="StayNest OLED Night Mode" width="100%" /> | <img src="docs/screenshots/02_light_mode_home.png" alt="StayNest Light Mode" width="100%" /> |

---

### 📅 Visual Date-Range Calendar & Interactive Booking
Interactive check-in and check-out range picker with unavailable booked dates visually crossed out (`strikethrough`), live INR quote calculation, and guest capacity selectors.

<div align="center">
  <img src="docs/screenshots/03_listing_detail_calendar.png" alt="Date Range Calendar Booking Widget" width="85%" />
</div>

---

### 👥 Group Split-Pay Checkout
Allows travel groups of 2+ guests to divide reservation costs equally. Generates unique shareable payment URLs (`/split-pay/:shareToken`), dynamic progress bars, and individual settlement tracking.

<div align="center">
  <img src="docs/screenshots/04_group_split_pay.png" alt="Group Split Payment Dashboard" width="85%" />
</div>

---

### 🏷️ Host Dashboard, 3D Spatial Metrics & Price Negotiations
Hosts can review real-time confirmed revenue, manage active property listings, and respond to custom guest price negotiation proposals (Accept, Counter-Offer, or Decline).

<div align="center">
  <img src="docs/screenshots/05_host_dashboard_3d.png" alt="Host Dashboard & Offers" width="85%" />
</div>

---

### 💳 Simulated Razorpay Sandbox & 3D Flippable Boarding Pass
Zero-key test payment checkout modal with simulated UPI, Card, and Netbanking verification, outputting a 3D flippable digital boarding pass complete with door access codes, passenger details, and barcode tokens.

| Simulated Razorpay Sandbox Sheet | 3D Stay Pass / Confirmation |
| :---: | :---: |
| <img src="docs/screenshots/07_razorpay_modal.png" alt="Razorpay Checkout Sheet" width="100%" /> | <img src="docs/screenshots/06_3d_boarding_pass.png" alt="3D Flippable Boarding Pass" width="100%" /> |

---

## 🏛️ System Architecture

The following diagram illustrates the end-to-end architecture across client components, state management contexts, Express middleware, database tier, and payment verification:

```mermaid
flowchart TD
    subgraph Client["Frontend Client (React 18 + Vite + Tailwind)"]
        UI["UI Pages & Bento Grid\n(Home, Details, Host, Trips, Split)"]
        Components["Reusable 3D Components\n(Tilt3DCard, BookingWidget, DayPicker)"]
        AuthCtx["AuthContext\n(JWT, User, Wishlist)"]
        ThemeCtx["ThemeContext\n(Light / Dark Token Engine)"]
    end

    subgraph API["Backend API (Node.js + Express + TypeScript)"]
        Router["Express App & Route Dispatcher"]
        AuthMid["Auth Middleware\n(Bearer JWT Verification)"]
        ZodVal["Zod Schema Validator\n(Listing & Booking Payloads)"]
        
        subgraph Endpoints["REST Endpoints"]
            AuthEP["/api/auth\n(login, register, wishlist)"]
            ListEP["/api/listings\n(CRUD, search, booked-dates)"]
            BookEP["/api/bookings\n(orders, split, verify)"]
            OffEP["/api/offers\n(negotiate, counter, auto-accept)"]
            HostEP["/api/host\n(dashboard analytics)"]
        end
    end

    subgraph Data["Database & Payment Providers"]
        Mongo[("MongoDB / In-Memory Instance\n(Users, Listings, Bookings, Offers)")]
        Razorpay["Razorpay SDK & Webhooks\n(Sandbox Order ID & Mock Verification)"]
    end

    UI --> AuthCtx
    UI --> ThemeCtx
    UI --> Components
    Components --> Router
    Router --> AuthMid
    Router --> ZodVal
    AuthMid --> Endpoints
    Endpoints --> Mongo
    BookEP --> Razorpay
```

---

## 🔄 Application Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Guest as Guest Traveler
    participant Web as StayNest Client
    participant Server as Express Backend
    participant DB as MongoDB Instance
    actor Host as Property Host

    Guest->>Web: Search destination & select dates on DayPicker
    Web->>Server: GET /api/listings/:id/booked-dates
    Server->>DB: Fetch conflicting reservations
    DB-->>Web: Cross out reserved dates & calculate INR quote

    alt Price Negotiation Flow
        Guest->>Web: Submit "Make an Offer" proposal
        Web->>Server: POST /api/offers
        alt Offer >= Host Auto-Accept Minimum
            Server-->>Web: Auto-Accepted! Generate checkoutToken
        else Offer < Minimum
            Server->>Host: Notify host on Dashboard
            Host-->>Server: Send Counter-Offer (PATCH /api/offers/:id/respond)
            Server-->>Guest: Counter rate ready for acceptance
        end
    else Group Split-Pay Flow
        Guest->>Web: Select Split Payment (2-20 ways)
        Web->>Server: POST /api/bookings/create-split-order
        Server->>DB: Save PENDING_SPLIT booking & generate share tokens
        Server-->>Guest: Share URLs for each co-traveler
    end

    Guest->>Web: Proceed to checkout
    Web->>Server: POST /api/bookings/create-order
    Server-->>Web: Return Razorpay Order ID & Amount
    Web->>Guest: Display Razorpay Checkout Sheet
    Guest->>Web: Confirm Payment (Simulated / Live)
    Web->>Server: POST /api/bookings/verify-payment
    Server->>DB: Update booking to CONFIRMED
    Server-->>Web: Booking verified!
    Web->>Guest: Render 3D Flippable Boarding Pass
```

---

## 🛠️ Complete Tech Stack

```
staynest-airbnb/
├── client/                     # Vite + React + TypeScript Frontend
│   ├── public/                 # Favicons, Web Manifest, PWA assets
│   ├── src/
│   │   ├── api/                # Typed fetch wrapper with error handling
│   │   ├── components/         # Tilt3DCard, BookingWidget, DayPicker, Navbar
│   │   ├── context/            # AuthContext & ThemeContext
│   │   ├── pages/              # Home, Detail, Host, Trips, Wishlist, SplitPay
│   │   └── types/              # Comprehensive TypeScript interfaces
│   ├── index.html              # Zero-flicker theme script & Google Fonts
│   └── tailwind.config.js      # Class-based dark mode & Geist typography
│
├── server/                     # Express + TypeScript Backend API
│   ├── src/
│   │   ├── config/             # Database connection & MongoDB memory boot
│   │   ├── middleware/         # JWT Bearer token authentication
│   │   ├── models/             # Mongoose schemas (Listing, Booking, User, Offer)
│   │   ├── routes/             # Auth, Listings, Bookings, Host, Offers
│   │   ├── seed/               # Sample data generator for 12 curated stays
│   │   └── utils/              # Date overlap detection algorithms
│   └── tsconfig.json           # Strict TypeScript configuration
└── docs/                       # High-resolution architectural screenshots
```

---

## 🚀 Quick Start

### 1. Prerequisites
- **Node.js:** v18.0.0 or higher
- **npm:** v9.0.0 or higher

### 2. Installation
Clone the repository and install all dependencies in one command:
```bash
git clone https://github.com/26Utkarsh/staynest-airbnb.git
cd staynest-airbnb
npm run install:all
```

### 3. Launch Development Server
```bash
npm run dev
```
- **Web Application:** http://localhost:5173
- **Backend API:** http://localhost:5000/api/health

### 4. Build for Production
```bash
npm run build
```

---

## 🔑 Demo Accounts

Use these pre-seeded demo accounts to test all guest and host capabilities:

| Role | Email | Password | Pre-loaded Access |
| :--- | :--- | :--- | :--- |
| **Demo Guest** | `guest@demo.com` | `password123` | Booking checkout, Wishlist, Group Split-Pay, Trips |
| **Demo Host** | `host@demo.com` | `password123` | Host Dashboard, Create/Edit Listings, Manage Offers |

---

## 📡 API Endpoints

### 🔐 Authentication (`/api/auth`)
- `POST /api/auth/register` — Create a new guest or host account.
- `POST /api/auth/login` — Sign in and receive JWT token.
- `GET /api/auth/me` — Retrieve authenticated user profile.
- `POST /api/auth/wishlist/:listingId` — Toggle listing bookmark.
- `GET /api/auth/wishlist` — Retrieve populated saved listings.

### 🏡 Listings (`/api/listings`)
- `GET /api/listings` — Search properties with filters (category, location, price, dates).
- `GET /api/listings/:id` — Fetch listing details, host profile, and guest reviews.
- `GET /api/listings/:id/booked-dates` — Get array of reserved date ranges.
- `POST /api/listings` — Create new property (Protected, Host only).
- `PUT /api/listings/:id` — Update property listing (Protected, Host only).
- `DELETE /api/listings/:id` — Delete property listing (Protected, Host only).

### 💳 Bookings & Payments (`/api/bookings`)
- `POST /api/bookings/create-order` — Initialize Razorpay order (mock or live).
- `POST /api/bookings/verify-payment` — Verify Razorpay signature and confirm stay.
- `POST /api/bookings/create-split-order` — Create group split payment order.
- `GET /api/bookings/split/:shareToken` — Retrieve public group split status.
- `POST /api/bookings/split/:shareToken/verify` — Settle an individual traveler share.
- `GET /api/bookings/my-trips` — Fetch guest's reserved trips and receipts.
- `PATCH /api/bookings/:id/cancel` — Cancel confirmed booking.

### 🏷️ Price Negotiation Offers (`/api/offers`)
- `POST /api/offers` — Submit a custom nightly rate proposal.
- `GET /api/offers/my-offers` — View guest's submitted offers and status.
- `GET /api/offers/host-offers` — View incoming offers on host's properties.
- `PATCH /api/offers/:id/respond` — Accept, decline, or counter an offer.
- `PATCH /api/offers/:id/accept-counter` — Accept host's counter-offer rate.

---

## 📄 License
This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
