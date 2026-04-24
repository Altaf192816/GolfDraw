# GolfDraw — Golf Performance, Prize Draws & Charity Platform
A subscription-driven web application combining golf performance tracking, monthly prize draws, and charitable giving. Built as part of a full-stack development assignment for Digital Heroes.

---

## 🌐 Live URL

```
https://golf-draw-eta.vercel.app
```

## 📋 Test Credentials

| Role  | Email                  | Password     |
|-------|------------------------|--------------|
| User  | user1@test.com         | Test@123456  |
| Admin | admin@golfdraw.com     | Admin@123456 |

---

## 📖 What Is GolfDraw?

GolfDraw is a platform where golf players subscribe monthly or yearly, enter their Stableford golf scores, and participate in a monthly prize draw. The more scores they enter, the better their chances of matching the drawn numbers. A portion of every subscription goes directly to the subscriber's chosen charity.

The platform is designed to feel emotionally engaging — leading with charitable impact rather than sport aesthetics.

---

## ⚙️ Tech Stack

| Layer         | Technology                              | Reason                                                         |
|---------------|-----------------------------------------|----------------------------------------------------------------|
| Framework     | Next.js 16 (App Router)                 | Vercel-native, API routes, server actions, SSR                 |
| Language      | TypeScript                              | Type safety across the full stack                              |
| Styling       | Tailwind CSS + shadcn/ui                | Rapid custom UI with accessible components                     |
| Database      | Supabase (PostgreSQL)                   | RLS for security, real-time capable                            |
| Auth          | Supabase Auth                           | JWT sessions, email/password, integrated with DB               |
| Storage       | Supabase Storage                        | Winner proof file uploads (private bucket)                     |
| Payments      | Razorpay                                | Stripe not available in India — Razorpay is the equivalent     |
| Date handling | date-fns + react-day-picker             | Score date validation, calendar UI with disabled dates         |
| Deployment    | Vercel                                  | New project created specifically                               |
| Validation    | Zod                                     | Schema validation on all server actions                        |

---

## ✨ Features

### 👤 Public Visitor
- Landing page with platform concept, how it works, prize pool breakdown
- Charity directory with search and filter
- Individual charity profile pages with upcoming golf events
- Responsive navbar with hamburger menu on mobile

### 🔐 Auth
- Email/password signup and login via Supabase Auth
- Profile auto-created on signup (no DB trigger — handled in server action)
- Route protection via `proxy.ts` (Next.js 16 equivalent of middleware)
- Role-based redirection — admin goes to `/admin`, user goes to `/dashboard`
- Logged-in users cannot visit homepage or auth routes

### 💳 Subscription
- Monthly (₹999) and yearly (₹9,999) plans
- Razorpay Checkout integration with signature verification
- Subscription status: `active`, `inactive`, `lapsed`, `cancelled`
- Lapsed detection on every dashboard visit (checks `current_period_end`)
- Charity contribution auto-calculated and recorded on payment

### ⛳ Score Management
- Stableford score entry (range: 1–45)
- Rolling 5-score limit — oldest auto-deleted when 6th score added
- One score per date — duplicate date guard (frontend calendar + backend check)
- Future dates disabled in calendar using react-day-picker
- Edit and delete scores inline
- Scores displayed in reverse chronological order

### 🏥 Charity System
- 6 pre-seeded charities with descriptions and placeholder images
- Featured charity highlighted at top of directory
- Users select charity at signup (minimum 10% contribution)
- Users can change charity and contribution % anytime from dashboard
- Independent donation flow (login required, no subscription needed)
- Contributions tracked per subscription period with source flag (`subscription` | `donation`)

### 🎯 Draw & Prize Engine
- One draw per calendar month enforced at server action level
- Draw lifecycle: `pending` → `simulated` → `published`
- Admin creates draw → runs simulation (preview winners) → publishes officially
- Re-simulate as many times as needed before publishing
- Random number generation (5 unique numbers, range 1–45)
- Match tiers: 5-match (40%), 4-match (35%), 3-match (25%) of pool
- Jackpot rolls over to next month if no 5-match winner
- Prize split equally among multiple winners in same tier
- Only highest tier awarded per user (5-match winner not also counted as 4-match)
- Draw mode toggle (random / algorithmic) — algorithmic mode UI built, uses random in this version

### 🏆 Winner Verification
- Winners see prize in dashboard winnings module after draw published
- Upload proof screenshot (JPG, PNG, WEBP, PDF — max 5MB)
- Stored in private Supabase Storage bucket (`winner-proofs`)
- Admin reviews proof via signed URL (1-hour expiry)
- Admin approves or rejects — user sees status in dashboard
- Rejected winners can re-upload proof
- Admin marks payout as `pending` → `paid`

### 📊 User Dashboard
1. **Subscription status** — plan, status badge, renewal date, subscribe CTA
2. **Score entry** — form with calendar, rolling limit warning, history list
3. **Charity panel** — current charity, contribution %, change charity popover
4. **Draw participation** — eligibility status, scores entered, draws run, wins count
5. **Winnings** — prize breakdown, verification status, proof upload, payout status

### 🛠️ Admin Panel
- **Overview** — total users, active subscribers, prize pool, charity contributions
- **Draw management** — create draw, simulate, re-simulate, publish
- **User management** — view all users, edit profile, edit golf scores, manage subscription status
- **Charity management** — add, edit, soft-delete charities with delete confirmation dialog
- **Winner verification** — table of all winners, review drawer, approve/reject, mark paid
- **Reports** — platform stats, draw history table with prize pool breakdown

---

## 🧠 Assumptions & Scope Decisions

| Decision | Reason |
|---|---|
| Razorpay instead of Stripe | Stripe does not support Indian merchants for subscription billing |
| Auto-renewal not implemented | Razorpay Subscriptions (recurring) requires additional setup. Subscription status is checked on each dashboard visit and marked `lapsed` if `current_period_end` has passed. Users must manually re-subscribe. |
| Algorithmic draw mode not implemented | Weighted scoring algorithm is designed and documented but uses random generation in this version due to time constraints. The UI toggle exists and the mode is stored in the DB. |
| No DB triggers | All logic (profile creation, `updated_at`, rolling score limit) handled in Next.js server actions for full visibility and testability. |
| RLS with service role | All admin operations use the Supabase service role key in server actions, which bypasses RLS. User-facing operations use the anon key with RLS policies enforced. |
| One draw per month | Enforced at server action level using a date range check on `scheduled_at`. DB-level unique index using `EXTRACT` was attempted but Postgres marked the function as non-immutable. |
| `proxy.ts` instead of `middleware.ts` | Next.js 16 replaces `middleware.ts` with `proxy.ts` using the `proxy` named export. |
| Donate page behind login | No subscription required but does not list it as a public visitor feature. Login required to record who donated. |
| Charity pages are public | public visitors can "explore listed charities". |
| `useTransition` for loading states | Next.js server actions that call `redirect()` throw internally before returning — `useState` loading never renders. `useTransition` correctly tracks pending state through redirects. |

---

## 📁 Project Structure

```
└── 📁golf-platform
    └── 📁actions
        ├── admin.ts
        ├── auth.ts
        ├── charity.ts
        ├── donation.ts
        ├── draw.ts
        ├── scores.ts
        ├── subscription.ts
        ├── winners.ts
    └── 📁app
        └── 📁(admin)
            └── 📁admin
                └── 📁charities
                    ├── loading.tsx
                    ├── page.tsx
                └── 📁draws
                    ├── loading.tsx
                    ├── page.tsx
                └── 📁reports
                    ├── loading.tsx
                    ├── page.tsx
                └── 📁users
                    ├── loading.tsx
                    ├── page.tsx
                └── 📁winners
                    ├── loading.tsx
                    ├── page.tsx
                ├── layout.tsx
                ├── loading.tsx
                ├── page.tsx
        └── 📁(auth)
            └── 📁login
                ├── loading.tsx
                ├── page.tsx
            └── 📁signup
                ├── loading.tsx
                ├── page.tsx
        └── 📁(dashboard)
            └── 📁dashboard
                ├── loading.tsx
                ├── page.tsx
            └── 📁donate
                ├── loading.tsx
                ├── page.tsx
            └── 📁draws
                ├── loading.tsx
                ├── page.tsx
            └── 📁subscribe
                ├── loading.tsx
                ├── page.tsx
        └── 📁(public)
            └── 📁charities
                └── 📁[slug]
                    ├── page.tsx
                ├── loading.tsx
                ├── page.tsx
        ├── favicon.ico
        ├── globals.css
        ├── layout.tsx
        ├── loading.tsx
        ├── not-found.tsx
        ├── page.tsx
    └── 📁components
        └── 📁admin
            ├── AdminNav.tsx
            ├── AdminScoreEditor.tsx
            ├── CharitiesTable.tsx
            ├── DrawManager.tsx
            ├── ProofViewer.tsx
            ├── SimulationResults.tsx
            ├── UsersTable.tsx
            ├── WinnersTable.tsx
        └── 📁auth
            ├── LoginForm.tsx
            ├── SignupForm.tsx
        └── 📁charities
            ├── CharityCard.tsx
            ├── CharitySearch.tsx
            ├── DonationForm.tsx
        └── 📁dashboard
            ├── CharityUpdatePopover.tsx
            ├── DashboardNav.tsx
            ├── EditScoreDialog.tsx
            ├── ParticipationModule.tsx
            ├── ProofUpload.tsx
            ├── ScoreEntryForm.tsx
            ├── ScoreList.tsx
            ├── WinningsModule.tsx
        └── 📁home
            ├── CharitiesSection.tsx
            ├── CTASection.tsx
            ├── DrawMechanics.tsx
            ├── HeroSection.tsx
            ├── HowItWorks.tsx
            ├── Navbar.tsx
        └── 📁subscription
            ├── SubscribePlans.tsx
        └── 📁ui
            ├── alert.tsx
            ├── badge.tsx
            ├── button.tsx
            ├── card.tsx
            ├── dialog.tsx
            ├── drawer.tsx
            ├── input.tsx
            ├── label.tsx
            ├── Loader.tsx
            ├── popover.tsx
            ├── select.tsx
            ├── separator.tsx
            ├── sonner.tsx
            ├── table.tsx
            ├── tabs.tsx
    └── 📁hooks
        ├── useDrawerDirection.ts
    └── 📁lib
        └── 📁supabase
            ├── admin.ts
            ├── client.ts
            ├── server.ts
        └── 📁utils
            ├── cn.ts
            ├── common.ts
        ├── draw-engine.ts
        ├── razorpay.ts
    └── 📁public
        ├── file.svg
        ├── globe.svg
        ├── next.svg
        ├── vercel.svg
        ├── window.svg
    └── 📁types
        ├── index.ts
    ├── .env.local
    ├── .gitignore
    ├── biome.json
    ├── components.json
    ├── next-env.d.ts
    ├── next.config.ts
    ├── package.json
    ├── pnpm-lock.yaml
    ├── pnpm-workspace.yaml
    ├── postcss.config.mjs
    ├── proxy.ts
    ├── README.md
    └── tsconfig.json
```

---

## 🔑 Key Design Decisions

### No database triggers
All logic lives in server actions — profile creation on signup, `updated_at` timestamps, rolling score limit. This keeps the codebase visible, testable, and maintainable without hidden DB-side behaviour.

### Pure draw engine
`lib/draw-engine.ts` is a pure TypeScript function with zero DB calls. Input: drawn numbers + eligible users. Output: winners by tier. The same function runs for both simulation and publish — no duplication.

### `useTransition` for loading states
Next.js server actions that call `redirect()` throw internally before returning a value. `useState` loading never renders because React never re-renders. `useTransition` correctly tracks pending state through the redirect lifecycle.

### Proxy instead of middleware
Next.js 16 replaces `middleware.ts` with `proxy.ts` using a `proxy` named export. Same functionality — runs before every request, handles auth redirects and role-based routing.

---