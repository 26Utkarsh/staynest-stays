<div align="center">

# 🏡 StayNest
### Full-Stack Vacation Rental & Stay Booking Platform (MERN + TypeScript + Razorpay)

An end-to-end, production-ready property discovery, dynamic pricing negotiation, group split-pay, and stay reservation platform built with **React 18, TypeScript, Tailwind CSS, Node.js, Express, MongoDB, and Razorpay**.

[![Live Demo](https://img.shields.io/badge/Live_Demo-staynest--stays.onrender.com-FF385C?style=for-the-badge&logo=render&logoColor=white)](https://staynest-stays.onrender.com)
[![GitHub Repo](https://img.shields.io/badge/GitHub-26Utkarsh%2Fstaynest--airbnb-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/26Utkarsh/staynest-airbnb)

[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.21-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas%20%2B%20In--Memory-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Razorpay](https://img.shields.io/badge/Razorpay-Sandbox%20%2B%20Live-0C2340?logo=razorpay&logoColor=white)](https://razorpay.com/)

### 🌐 **[Open Live Web App → https://staynest-stays.onrender.com](https://staynest-stays.onrender.com)**

> *Note: Hosted on Render's free tier — the first request after inactivity may take ~30 seconds to wake the server.*

[Key Features](#-key-features) • [Visual Showcase](#-visual-showcase) • [Architecture](#-system-architecture) • [Workflow](#-application-workflow) • [Tech Stack](#-complete-tech-stack) • [Quick Start](#-quick-start) • [Deploy on Render](#-deploy-to-rendercom) • [API Reference](#-api-endpoints)

</div>

---

## ✨ Key Features

- **🌓 Dual-Theme Engine (Light Default + OLED Night Mode):** Boots cleanly into crisp **Light Mode** (`#FFFFFF` + `#FF385C`) with a zero-flicker inline theme boot script, Geist typography, and a 1-tap toggle to pure **OLED Night Mode** (`#000000` + `#006EFE`).
- **🏷️ Horizontal Best Deals Carousel:** Interactive seasonal promotions strip (*Goa Beachfront Escapes*, *Luxury Rate Negotiation*, *Group Split-Pay*, *Himalayan Cabins*, *Heritage Havelis*) that dynamically filters the live stays feed.
- **🔍 Smart Search, Sorting & Filter Chips:** Quick destination pills, tactile guest steppers, date-availability overlap filtering, live sorting (*Recommended*, *Price Low→High*, *Price High→Low*, *Top Rated*), and dismissible active filter chips.
- **📅 Visual Date-Range Calendar:** Interactive `react-day-picker` calendar (`mode="range"`) with already-reserved dates crossed out and disabled, preventing overlapping check-in/check-out spans while syncing live INR quotes (`nightlyRate × nights + cleaningFee + serviceFee`).
- **🖼️ Full-Screen Photo Lightbox & Mapped Amenities:** 5-photo bento gallery and mobile swipe carousel with a keyboard-navigable (`←` / `→` / `Esc`) lightbox viewer, native/clipboard Share button, and custom amenity icons.
- **🤝 Live Price Negotiation ("Make an Offer"):** Guests can propose custom nightly rates; offers meeting the host's threshold auto-accept immediately, while lower offers route to the Host Dashboard for **Accept / Counter-Offer / Decline**.
- **👥 Group Split-Pay Checkout:** Divide stay totals across 2–20 travelers with unique shareable settlement links (`/split-pay/:shareToken`), real-time progress bars, and individual Razorpay receipts.
- **💳 Razorpay Checkout & 3D Stay Pass:** Zero-key sandbox simulation (or live Razorpay SDK via env keys) generating a flippable 3D boarding pass with door access codes and reservation metadata.
- **🏠 Full Host Management Suite:** Create, edit (`/host/edit/:id`), and delete properties, track confirmed revenue analytics, and manage guest offers in one dashboard.
- **❤️ Optimistic Wishlists & Guest Reviews:** Instant heart bookmarking (`/wishlists`) and verified guest review submission with automatic rating recalculation.

---

## 📸 Visual Showcase

### 🌓 Light Mode (Default) vs. OLED Night Mode + Best Deals Banner
Crisp Light Mode by default with coral-red accents (`#FF385C`), horizontal **Best Deals** promotional cards, active filter chips, sorting, and instant switching to pure black OLED Night Mode (`#006EFE`).

| Light Mode (Default) | OLED Night Mode |
| :---: | :---: |
| <img src="docs/screenshots/02_light_mode_home.png" alt="StayNest Light Mode with Best Deals Banner" width="100%" /> | <img src="docs/screenshots/01_dark_mode_home.png" alt="StayNest OLED Night Mode" width="100%" /> |

---

### 🔍 Smart Search Filters & Full-Screen Photo Lightbox
Quick destination pills, guest count steppers, and a responsive full-screen lightbox with keyboard shortcuts and thumbnail strip navigation.

| Search & Destination Quick Pills | Full-Screen Photo Lightbox |
| :---: | :---: |
| <img src="docs/screenshots/09_search_filters.png" alt="Search Stays & Filters Modal" width="100%" /> | <img src="docs/screenshots/08_photo_lightbox.png" alt="Full-Screen Photo Lightbox" width="100%" /> |

---

### 📅 Visual Date-Range Calendar & Interactive Booking
Interactive check-in and check-out range picker with unavailable booked dates visually crossed out (`strikethrough`), live INR quote calculation, and guest capacity selectors.

<div align="center">
  <img src="docs/screenshots/03_listing_detail_calendar.png" alt="Date Range Calendar Booking Widget" width="85%" />
</div>

---

### 👥 Group Split-Pay Checkout
Allows travel groups of 2+ guests to divide reservation costs equally, generating shareable payment URLs (`/split-pay/:shareToken`), live completion bars, and per-traveler tracking.

<div align="center">
  <img src="docs/screenshots/04_group_split_pay.png" alt="Group Split Payment Dashboard" width="85%" />
</div>

---

### 🏷️ Host Dashboard, 3D Spatial Metrics & Price Negotiations
Hosts review real-time confirmed revenue, edit or remove property listings, and respond to custom guest price proposals.

<div align="center">
  <img src="docs/screenshots/05_host_dashboard_3d.png" alt="Host Dashboard & Offers" width="85%" />
</div>

---

### 💳 Simulated Razorpay Sandbox & 3D Flippable Boarding Pass
Zero-key test payment checkout sheet supporting simulated UPI, Card, and Netbanking verification, outputting a 3D flippable digital boarding pass with check-in details.

| Simulated Razorpay Sandbox Sheet | 3D Stay Pass / Confirmation |
| :---: | :---: |
| <img src="docs/screenshots/07_razorpay_modal.png" alt="Razorpay Checkout Sheet" width="100%" /> | <img src="docs/screenshots/06_3d_boarding_pass.png" alt="3D Flippable Boarding Pass" width="100%" /> |

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    subgraph Client["Frontend Client (React 18 + Vite + TypeScript + Tailwind)"]
        UI["Pages (Home, Detail, Host, Trips, Wishlists, SplitPay, 404)"]
        Components["Components (DealsBanner, PhotoLightbox, Tilt3DCard, BookingWidget)"]
        AuthCtx["AuthContext (Silent Session, JWT Cookie, Optimistic Wishlist)"]
        ThemeCtx["ThemeContext (Light Default / OLED Dark Token Engine)"]
    end

    subgraph API["Backend API (Node.js + Express + TypeScript)"]
        Router["Express Server + Security Headers + Static SPA Serving"]
        AuthMid["Auth Middleware (JWT Cookie + Optional Session Resolver)"]
        ZodVal["Zod Schema Validators"]

        subgraph Endpoints["REST Endpoints"]
            AuthEP["/api/auth (session, login, register, wishlist)"]
            ListEP["/api/listings (search, sort, CRUD, booked-dates, reviews)"]
            BookEP["/api/bookings (orders, split-pay, verify, cancel)"]
            OffEP["/api/offers (negotiate, counter, auto-accept)"]
            HostEP["/api/host (analytics, host listings)"]
        end
    end

    subgraph Data["Database & Payment Providers"]
        Mongo[("MongoDB Atlas / In-Memory MongoDB\n(Users, Listings, Bookings, Offers, Reviews)")]
        Razorpay["Razorpay SDK & Webhooks\n(Sandbox Order ID & Mock/Live Verification)"]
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

    Guest->>Web: Browse Best Deals, filter, sort & pick dates on DayPicker
    Web->>Server: GET /api/listings/:id/booked-dates
    Server->>DB: Fetch conflicting reservations
    DB-->>Web: Cross out reserved dates & calculate live INR quote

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
    Web->>Guest: Display Razorpay Checkout Sheet (Mock / Live)
    Guest->>Web: Confirm Payment
    Web->>Server: POST /api/bookings/verify-payment
    Server->>DB: Update booking to CONFIRMED
    Server-->>Web: Booking verified!
    Web->>Guest: Render 3D Flippable Boarding Pass
```

---

## 🛠️ Complete Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript 5.7, Vite 6, Tailwind CSS 3.4, React Router v7, `react-day-picker`, `date-fns`, `lucide-react`, Geist Typography |
| **Backend** | Node.js, Express 4, TypeScript, Zod validation, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, security headers |
| **Database** | Mongoose 8 + MongoDB Atlas (or zero-config `mongodb-memory-server` fallback with automatic seeding) |
| **Payments** | Razorpay SDK (lazy-loaded on live mode) + built-in zero-key Sandbox Mock Checkout & HMAC signature verification |
| **Deployment** | Single-service Render.com Blueprint (`render.yaml`) serving `/api/*` + static Vite SPA `/*` |

```text
staynest-airbnb/
├── client/                     # Vite + React + TypeScript Frontend
│   ├── public/                 # Web Manifest, robots.txt, PWA metadata
│   ├── src/
│   │   ├── api/                # Typed fetch wrapper & INR currency formatter
│   │   ├── components/         # DealsBanner, PhotoLightbox, Tilt3DCard, BookingWidget, Navbar, SearchModal
│   │   ├── context/            # AuthContext & ThemeContext (Light default + OLED Dark)
│   │   ├── pages/              # Home, Detail, Auth, Host, Edit, Trips, Wishlist, SplitPay, NotFound
│   │   ├── utils/              # Lazy Razorpay script loader
│   │   └── types/              # Strict TypeScript domain interfaces
│   ├── index.html              # Zero-flicker Light/Dark boot script & Geist Fonts
│   └── tailwind.config.js      # Class-based dark mode & Geist font family
│
├── server/                     # Express + TypeScript Backend API
│   ├── src/
│   │   ├── config/             # Database connection & In-Memory MongoDB boot
│   │   ├── middleware/         # JWT cookie auth + optional session resolver
│   │   ├── models/             # Mongoose schemas (Listing, Booking, User, Offer, Review)
│   │   ├── routes/             # Auth, Listings, Bookings, Host, Offers, Webhooks
│   │   ├── seed/               # Automatic demo data seeder (10 curated stays across India)
│   │   └── utils/              # Date overlap detection & quote math
│   └── tsconfig.json           # Strict TypeScript configuration
│
├── docs/screenshots/           # Application UI screenshots
├── render.yaml                 # 1-Click Render.com Blueprint config
└── package.json                # Unified workspace scripts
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
- **Backend API Health:** http://localhost:5000/api/health

### 4. Build & Run Production Locally
```bash
npm run build
npm start
```

---

## ☁️ Deploy to Render.com

Live production deployment: **[https://staynest-stays.onrender.com](https://staynest-stays.onrender.com)**

StayNest is configured for single-service full-stack deployment on [Render.com](https://render.com). Express serves the REST API under `/api/*` and statically serves the built React SPA under `/*` with wildcard SPA fallback — avoiding cross-origin cookie issues (`credentials: 'include'`) and running cleanly on the free tier.

### Option 1: 1-Click Blueprint Deployment (Recommended)

The repository includes a ready-to-use [`render.yaml`](render.yaml) blueprint:

1. Sign up or log in to [Render Dashboard](https://dashboard.render.com/).
2. Click **New +** → **Blueprint**.
3. Connect `https://github.com/26Utkarsh/staynest-airbnb`.
4. Render automatically detects `render.yaml`, configures build/start commands, sets `name: staynest-stays`, and generates a secure `JWT_SECRET`.
5. Click **Apply**.

> **Tip:** Keeping `airbnb` out of the public `*.onrender.com` service subdomain avoids automated browser brand-impersonation false positives.

---

### Option 2: Manual Web Service Deployment

| Setting | Value |
| :--- | :--- |
| **Name** | `staynest-stays` |
| **Branch** | `main` |
| **Runtime** | `Node` |
| **Build Command** | `npm run install:all && npm run build` |
| **Start Command** | `npm start` |
| **Health Check Path** | `/api/health` |

| Environment Variable | Value | Description |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Enables production SPA serving & secure cookies |
| `PORT` | `10000` | Render default port |
| `MONGO_URI` | `memory` | In-memory MongoDB (or your MongoDB Atlas URI) |
| `JWT_SECRET` | *(32+ random chars)* | Secret for signing JWT session tokens |
| `RAZORPAY_KEY_ID` | `mock` | Sandbox mock key (or real `rzp_test_...` key) |
| `RAZORPAY_KEY_SECRET` | `mock_secret` | Sandbox mock secret (or real test secret) |
| `RAZORPAY_WEBHOOK_SECRET` | `mock_webhook_secret` | Webhook verification secret |

---

### 💾 Persistent Database with MongoDB Atlas (Optional)

By default, `MONGO_URI=memory` spins up an in-memory MongoDB instance with pre-seeded stays and demo accounts. For persistent bookings and listings across restarts:

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Whitelist `0.0.0.0/0` under **Network Access** and create a database user.
3. Update `MONGO_URI` in Render's **Environment** settings to your Atlas connection string and redeploy.

---

## 🔑 Demo Accounts

Use the built-in one-click login buttons on `/auth` or sign in manually:

| Role | Email | Password | Pre-loaded Access |
| :--- | :--- | :--- | :--- |
| **Demo Guest** | `guest@demo.com` | `password123` | Booking checkout, Wishlists, Group Split-Pay, Trips, Offers |
| **Demo Host** | `host@demo.com` | `password123` | Host Dashboard, Create/Edit/Delete Listings, Offer Negotiation |

---

## 📡 API Endpoints

### 🔐 Authentication (`/api/auth`)
- `GET /api/auth/session` — Silent session check (`200 { user: null }` when signed out).
- `POST /api/auth/register` — Create a new guest or host account.
- `POST /api/auth/login` — Sign in and receive HTTP-only JWT cookie.
- `POST /api/auth/logout` — Clear session cookie.
- `GET /api/auth/me` — Retrieve authenticated user profile (`401` if unauthenticated).
- `POST /api/auth/wishlist/:listingId` — Toggle listing bookmark.
- `GET /api/auth/wishlist` — Retrieve populated saved listings.

### 🏡 Listings (`/api/listings`)
- `GET /api/listings` — Search & sort properties (`category`, `location`, `guests`, `minPrice`, `maxPrice`, `checkIn`, `checkOut`, `sort`).
- `GET /api/listings/:id` — Fetch listing details, host profile, and guest reviews.
- `GET /api/listings/:id/booked-dates` — Get reserved date ranges.
- `POST /api/listings` — Create new property (Protected).
- `PUT /api/listings/:id` — Update property listing (Protected, Owner only).
- `DELETE /api/listings/:id` — Delete property listing (Protected, Owner only).
- `POST /api/listings/:id/reviews` — Submit guest rating & review (Protected).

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
