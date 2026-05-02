# WorkLeisure Restaurant — Frontend

The primary web portal for the WorkLeisure platform, serving all 6 user roles: Working Professional, Entity Manager, Admin, Organisation, Referral Partner, and Employee.

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | React 18 + Vite 5 |
| **Language** | JavaScript (ES Modules) |
| **Routing** | React Router DOM v6 (lazy-loaded routes, `ProtectedRoute`, `ProfileCompletionGuard`) |
| **State (Global)** | Redux Toolkit + `redux-persist` (9 slices: auth, currentUserData, workspaceFilter, employeeForm, foodOrder, chat, notification, booking, entityAdmin) |
| **State (Server)** | RTK Query with `baseQueryWithAuth` (20 API service files via `api.injectEndpoints`) |
| **Styling** | Tailwind CSS 3 + Sass (legacy — migration in progress) |
| **UI Components** | Radix UI (scroll, switch, tooltip), Tremor (analytics), react-datepicker |
| **Charts** | Chart.js + react-chartjs-2 (primary), Recharts (legacy — migration in progress) |
| **Carousels** | Embla Carousel (primary), react-slick (legacy — migration in progress) |
| **Animations** | Framer Motion, AOS (Animate On Scroll) |
| **Real-time** | Socket.IO Client (chat, notifications, presence updates) |
| **Auth** | Firebase (social auth), JWT (Bearer tokens via RTK Query) |
| **Payments** | Razorpay Checkout (deferred script loading) |
| **QR Scanner** | html5-qrcode |
| **PDF** | jsPDF (receipt generation) |
| **Icons** | `@deotech-solutions/icon-library` (custom, see below) |
| **SEO** | react-helmet-async |
| **Analytics** | Google Analytics 4 (via `react-facebook-pixel` + custom GA tracking) |

---

## Quick Start

### Prerequisites
- **Node.js:** v18+
- **npm:** v9+
- Backend running at `http://localhost:3000` (see backend repo)

### Setup
```bash
git clone <repo-url>
cd workleisure_restaurant_FE
npm install
cp .env.development .env.development.local   # Edit API URL if needed
npm run dev
```
**Local URL:** `http://localhost:5173`

### Available Scripts
| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run build:analyze` | Build with Rollup bundle visualizer |
| `npm run preview` | Preview production build locally |
| `npm run lint` | ESLint check |
| `npm run format` | Prettier formatting |

---

## Environment Variables

Create `.env.development` (or `.env.production`) with:

| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Backend API URL | `http://localhost:3000/api` |
| `VITE_S3_URL` | S3 bucket name | `dev-workleisure-fe` |
| `VITE_S3_ASSETS_URL` | S3 assets CDN | `https://dev-workleisure-fe.s3.ap-south-1.amazonaws.com` |
| `VITE_ENV` | Environment tag | `dev` / `staging` / `production` |
| `VITE_GA_TRACKING_ID` | Google Analytics ID | `G-XXXXXXXXXX` |
| `VITE_RAZORPAY_KEY_ID` | Razorpay public key | `rzp_test_XXXXX` |
| `VITE_RECAPTCHA_SITE_KEY` | reCAPTCHA v2 site key | `6LcXXXXXX` |

---

## Project Structure

```
src/
├── components/         # Shared UI components (Navbar, Footer, Icon, modals, guards)
├── features/           # Feature portals (self-contained modules)
│   ├── AdminPortal/    # Platform admin dashboard, audits, moderation
│   ├── BookingOverview/ # WP portal — discovery, booking, subscriptions, credits
│   ├── Community/      # Networking dashboard, connections, posts, chat
│   ├── EntityManager/  # Venue management — menu, spaces, orders, wallet
│   └── Organisation/   # B2B portal — employees, subscriptions, analytics
├── pages/              # Standalone pages (Home, About, Auth, Public Events, etc.)
├── store/
│   ├── slices/         # Redux slices (auth, chat, notification, foodOrder, etc.)
│   ├── services/       # RTK Query API definitions (20 files)
│   └── index.js        # Store configuration with redux-persist
├── utils/              # Helpers and utilities
└── App.jsx             # Root router config (lazy loading, guards, socket init)
```

---

## Icon Library

This project uses a custom `@deotech-solutions/icon-library`.

### ⚠️ Tree-Shaking: Use Granular Imports

**DO NOT** import the monolithic `iconMap` or `getIconUrl` from the root — it bloats the bundle.

```jsx
// ✅ CORRECT — Granular dynamic import
const iconModule = await import('@deotech-solutions/icon-library/src/icons/MyIcon.js');

// ✅ CORRECT — Static granular import
import MyIcon from '@deotech-solutions/icon-library/src/icons/MyIcon.js';

// ❌ WRONG — Pulls in the entire icon map
import { iconMap, getIconUrl } from '@deotech-solutions/icon-library';
```

Use `src/iconNames.js` from the library if you need a static list of available icon names.

---

## Feature Portals

| Portal | Path Prefix | Role | Key Features |
| :--- | :--- | :--- | :--- |
| **WP (Booking)** | `/booking/*` | `professional` | Discovery, booking, QR check-in, credits, subscriptions, events, networking |
| **Entity Manager** | `/entity-manager/*` | `entity_manager` | Menu (AI extraction), spaces, food orders, wallet, audit |
| **Admin** | `/admin/*` | `admin` | Dashboard, audits, users, plans, promos, leads, campaigns, cron |
| **Organisation** | `/org/*` | `organisation` | Dashboard, employees, subscriptions |
| **Referral Partner** | `/referral-partner/*` | `referral_partner` | Dashboard, referrals, entity registration, wallet |
| **Employee** | `/employee/*` | `employee` | Dashboard, workspace access |

### Global Overlays
- **ChatWidget** — Real-time messaging (organisation, employee, professional)
- **GlobalFeedbackModal** — Entity feedback (all authenticated users)
- **FoodOrderModal** — In-venue food ordering (professional only)

---

## Performance Optimizations

- **Lazy Loading:** All pages via `React.lazy()` + `Suspense`
- **Compression:** Gzip + Brotli (98 files each)
- **Vendor Chunking:** React (102KB), Charts (145KB), UI (15KB), Utils (62KB brotli)
- **Deferred Scripts:** Razorpay and reCAPTCHA loaded with `defer`
- **Build:** esbuild minification via Vite

---

## Deployment

```bash
npm run build
# Upload dist/ to S3, invalidate CloudFront
```

Production deployment is handled by `deploy.sh` which syncs `dist/` to AWS S3 and triggers a CloudFront `/*` invalidation.

---

## Design System

See [`design.md`](./design.md) for the WorkLeisure Design DNA (Teal theme, glassmorphism, roundedness, animation tokens).

## Backend Documentation

Architecture and workflow docs live in the backend repo at `docs/`:
- `FE_Core_Architecture.md` — State management, real-time, providers, overlays
- `FE_Feature_Portals.md` — All 6 portals in detail
- `FE_Routing_AccessControl.md` — Route guards and access control patterns
