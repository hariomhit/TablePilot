# TablePilot Implementation Checklist & Feature Status

Statuses: **Implemented** | **Tested** | **Demo-only** | **Requires credentials** | **Planned**

## Part 1: Firebase Setup & Design Foundation
| Capability | Status | Notes |
| :--- | :--- | :--- |
| Next.js App Router & TypeScript Setup | **Implemented** | Strict TypeScript, Tailwind CSS |
| Warm Hospitality Design System & Tokens | **Implemented** | `#F8F4EC`, `#790D1B`, `#19090C`, Playfair + Inter |
| Reusable Accessible UI Components | **Implemented** | 24 UI primitives + `OwnerShell` & `GuestShell` |
| Firebase Client / Server SDK Isolation | **Implemented** | `client.ts` & server-only `admin.ts` |
| Deny-by-Default Firestore & Storage Rules | **Tested (Static)** | Verified by `rules-structure.test.ts`; live emulator tests require Java + Firebase Emulator run |
| Integer Paise Money Helpers (`paise.ts`) | **Tested** | 10 unit tests passing |

## Part 2: Public Website, Navbar, Footer & Legal Structure
| Capability | Status | Notes |
| :--- | :--- | :--- |
| Editorial Homepage (`/`), Navbar & Footer | **Implemented** | Responsive sticky header, arch hero, demo simulator, pricing, FAQ |
| Public Pages (`/features`, `/how-it-works`, `/industries`, `/pricing`, `/demo`, `/about`, `/careers`, `/contact`) | **Implemented** | Contact form honestly reports unconfigured delivery in Demo Mode |
| Legal Drafts (`/legal/terms`, `/privacy`, `/refunds`, `/cookies`, `/acceptable-use`, `/data-requests`, `/accessibility`) | **Implemented** | Business-reviewable draft templates |

## Part 3: Authentication & 9-Step Owner Onboarding
| Capability | Status | Notes |
| :--- | :--- | :--- |
| Auth Routes (`/login`, `/signup`, `/verify`, `/forgot-password`, `/reset-password`, `/staff-login`, `/rewards`) | **Implemented** | Firebase Auth integrated + Demo session fallback |
| 9-Step Guided Onboarding (`/onboarding/[step]`) | **Implemented** | Profile, revocable QR tokens, menu import, allergen review gate, recipes, stock, staff, adapters, launch check |

## Part 4: Owner Workspace & Restaurant Management
| Capability | Status | Notes |
| :--- | :--- | :--- |
| Three-Card Autopilot (`/app`) | **Implemented** | Business Today, Profit & Stock, Action Center (individual approvals + audit trail) |
| Management Sub-Routes (`/app/orders`, `tables`, `menu`, `media`, `recipes`, `costs`, `inventory`, `suppliers`, `purchases`, `customers`, `loyalty`, `campaigns`, `reports`, `staff`, `integrations`, `settings`, `help`) | **Implemented (Demo State)** | Backed by synchronized `WorkspaceContext` in Demo Mode; Firestore Cloud Functions ready for Connected Mode |

## Part 5: Customer QR Ordering & Checkout
| Capability | Status | Notes |
| :--- | :--- | :--- |
| Table Token Resolver (`/q/[tableToken]`) | **Implemented** | Rejects unrecognized and revoked QR tokens (`demo-table-revoked`) |
| Guest Menu, Dish Detail, Cart, Checkout, Live Tracker, Wallet (`/r/[restaurantSlug]/*`) | **Implemented (Demo State)** | Server-style paise quotes, expiry countdown, idempotency keys, split bill, Who Pays wheel |

## Part 6: Kitchen, Staff, Payments & Reconciliation
| Capability | Status | Notes |
| :--- | :--- | :--- |
| Kitchen Display (`/kitchen`), Waiter/Runner (`/staff`), Cashier (`/cashier`) | **Implemented (Demo State)** | Station filters, timers, delivery confirmation, equal bill split, authorized refunds |
| Cloud Functions (`functions/src/*`) | **Implemented** | 2nd-gen TypeScript functions for quotes, idempotent orders, webhooks, refunds, invoice review, single-use rewards |

## Part 7 & 8: Cost/Margin Engines, AI Discovery, Platform Admin & Testing
| Capability | Status | Notes |
| :--- | :--- | :--- |
| Domain Engines (`costDelta`, `marginGuard`, `quoteEngine`, `loyaltyEngine`, `cravingConcierge`, `voiceParser`) | **Tested** | Verified by `engines.test.ts` |
| Platform Admin Console (`/platform-admin`) | **Implemented (Demo State)** | Tenant accounts, adapter health, feature flags, audit log |
| External Adapters (Payments, OCR, WhatsApp, ESC/POS Printer) | **Demo-only / Requires credentials** | Honest status reporting; never fakes live delivery or card processing |
