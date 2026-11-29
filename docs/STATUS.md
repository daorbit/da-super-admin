# DA Orbit Super Admin: progress and pending work

Last updated: 2026-11-27. Read this with [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md), which explains why things are built this way.

## At a glance

| Phase | Goal | State |
|---|---|---|
| 0. Foundations | A secure, empty console | Done, except passkeys, the OpenAPI file and approvals |
| 1. See everything (read only) | One place to look | Connectors and screens done. Ledger, events and snapshots still to do |
| UI rebuild | Professional UI on Mantine | Done |
| 2. Safe actions | Support work without product dashboards | Started: Quantalog user actions (see 3.3) |
| 3. Central pricing | Change prices and limits without deploys | Started: Pexlora prices, offers, FX and releases (see 3.4). Pexlora doesn't read them yet |
| 4. Configuration and product tools | Flags, maintenance, moving Quantalog's admin tools | Not started |
| 5. Hardening and retirement | Approvals, alerts, remove old admin screens | Not started |
| 6. DA Orbit ID | One login across products | Not started |

Decisions already made are in section 14 of the plan.

---

## 1. What is done

### 1.1 Console foundations (phase 0)

| Area | What exists | Where |
|---|---|---|
| Project | Next.js 16 App Router, TypeScript strict, Mongoose 9, MongoDB database `da_super_admin` | repo root |
| Admin sign-in | Email and password, then a mandatory 6-digit TOTP code. Generic errors, bcrypt timing equaliser, lockout after 5 failures for 15 minutes (by email and by IP) | `features/auth`, `server/auth`, `server/security/attempt-lock.ts` |
| Invites | Invite-only accounts. A link valid once for 72 hours sets name, password and TOTP (QR code shown) | `server/admins/invites.ts`, `app/(auth)/invite/[token]` |
| Sessions | DB-backed (`AdminSession` with `jti`), 30-minute idle timeout, 12-hour maximum, revocable, list of signed-in devices | `server/auth/sessions.ts`, `/settings` |
| Re-confirmation (step-up) | Sensitive actions ask for a fresh TOTP code, which is valid for 5 minutes | `server/actions/guarded.ts`, `features/auth/components/StepUpProvider.tsx` |
| Roles and permissions | 29 permissions, 4 system roles (Super Admin, Product Admin, Support Admin, Finance Admin) and custom roles. Each grant has a product scope. An admin can't grant access they don't hold, can't change their own access, and can't remove the last Super Admin | `config/permissions.ts`, `config/system-roles.ts`, `server/rbac` |
| Audit log | Append-only and hash-chained. Refused actions are logged too. Filter screen and "Verify Integrity" button | `server/audit`, `/audit` |
| Product registry | Quantalog, Pexlora, DA Forms and Invoicing, each with base URL, status, capabilities and last health check | `server/products`, `/products` |
| Signing keys | ES256 key pair. The private key is in the console's environment, the public key in each product. Public JWKS at `/api/distribution/jwks` | `scripts/generate-keys.ts`, `server/connectors/signing.ts` |
| Connector package | `@da-orbit/platform-connector`: permissions, API contract types, token signing and verifying, replay store, Express middleware, product event signing | `packages/platform-connector` |
| Scripts | `npm run keys:generate`, `npm run db:seed`, `npm run admin:create -- --email …` | `scripts/` |
| Security headers | CSP, `X-Frame-Options: DENY`, `noindex`, HSTS in production | `config/security-headers.ts` |

### 1.2 Product connectors (phase 1, first half)

Every connector lives at `/api/platform/v1` on its product. Each call carries a 60-second ES256 token, scoped to one permission and checked against `PLATFORM_PUBLIC_KEYS`.

| Product | Endpoints | Replay protection | Files |
|---|---|---|---|
| Quantalog (`real-ana-be`) | capabilities, health, metrics summary, users (list, detail), subscriptions, payments | MongoDB (`PlatformTokenUse`, expiry index) | `src/http/routes/platform.ts`, `src/modules/platform/*`, `src/http/middleware/platform-auth.ts` |
| Pexlora | the same | MongoDB (`PlatformTokenUse`) | `src/app/api/platform/v1/*`, `src/lib/platform/*`, `src/services/platform/*` |
| DA Forms (`da-forms/backend`) | capabilities, health, metrics summary | In memory, per instance (read-only data) | `src/routes/platform.route.ts`, `src/lib/platform-token.ts`, `src/services/platform-*.ts` |
| Invoicing (`invoice-generator/backend`) | the same | In memory, per instance | same layout as DA Forms |

Other product changes made for phase 1:
- Quantalog's Razorpay and Cashfree orders and auto-renew subscriptions now carry `notes.app = "quantalog"` (`modules/billing/payment-tag.ts`).
- Pexlora records `User.lastActiveAt`, at most once an hour, whenever a signed-in user spends quota (`lib/api/quota.ts`).
- DA Forms and Invoicing report only counts. Money they handle belongs to customers, not DA Orbit, so their revenue is always empty.

### 1.3 Console screens (phase 1, first half)

| Screen | What it does |
|---|---|
| Overview | Totals across products (users, new users, paying customers, 30-day revenue) and one card per product. Each card loads on its own, so a slow product doesn't block the page |
| Products | Registry with connector version, health and status. Detail page with **Check Connection**, connection settings and status |
| Users | Search across Quantalog and Pexlora, per-product tabs and paging |
| User profile | Workspaces (Quantalog), subscriptions, last 50 payments, account facts, and the same person's accounts in other products. Each view is logged as `customer.viewed` |
| Subscriptions | Per-product tabs, status filter (active, payment failing, expired), paging |
| Payments | Per-product tabs, status filter (paid, failed, started, refunded), paging |
| Administrators | Invite, disable and enable, grant and remove roles with a product scope, pending invites |
| Roles | List, permission matrix, create, edit and delete custom roles |
| Audit log | Filters, change details in a popover, integrity check |
| Security | Signed-in devices, sign out a device, change password |

Supporting pieces:
- **Connector client** (`server/connectors/client.ts`): 6-second timeout, and calls to a product pause for 30 seconds after three failures in a row.
- **Person linking** (`server/identity/linking.ts`, `Person` and `ProductAccount` models): accounts are linked automatically when both sides have a verified email.

### 1.4 UI

- Mantine 9 throughout, with one theme file (`src/theme/theme.ts`) and light and dark mode.
- `AppShell` for the layout, ⌘K search with `@mantine/spotlight`, notifications at the top centre, `PinInput` for codes, a show/hide toggle on passwords, and confirmation dialogs before sensitive actions.
- Styling rules: Mantine props and CSS modules only. No Tailwind, no inline styles, no comments in CSS.
- Server components use Mantine's flat exports (`TableTr`, `GridCol`, `InputWrapper`). Links rendered from them go through `components/ui/ButtonLink.tsx`.

---

## 2. Before going live with what exists

| # | Task | Notes |
|---|---|---|
| 1 | Type-check Quantalog, DA Forms and Invoicing | Their connector code hasn't been type-checked yet. Run `npx tsc --noEmit` in `real-ana-be`, `da-forms/backend` and `invoice-generator/backend` |
| 2 | Deploy the four product repos | Commit and push the phase 1 changes listed in 1.2 |
| 3 | Create Quantalog's new index | In `real-ana-be`: `npm run db:indexes -- --write`. Production doesn't build indexes on deploy |
| 4 | Use a production key pair | `npm run keys:generate production`. The private half goes only into the console's Vercel project, the public half into the four products' `PLATFORM_PUBLIC_KEYS`. The key currently on Vercel is the local one |
| 5 | Deploy the console | Vercel project at `admin.daorbit.in` in `bom1`, restricted by IP with the Vercel firewall. Variables: `SUPER_ADMIN_MONGODB_URI`, `MONGODB_DB_NAME`, `APP_URL`, `SESSION_SECRET`, `ENCRYPTION_KEY`, `IP_HASH_SALT`, `PLATFORM_SIGNING_KID`, `PLATFORM_SIGNING_KEY` |
| 6 | Seed and create the first admin in production | `npm run db:seed`, then `npm run admin:create -- --email …` against the production database |
| 7 | Set Pexlora's base URL | Products → Pexlora → API base URL. It's blank because the domain isn't in Pexlora's config |
| 8 | Check every connection | Products → each product → **Check Connection** |
| 9 | Rotate the Atlas password | It was pasted into `.env.example` once. It's now only in the gitignored `.env`, but rotate it if that file was shared |

---

## 3. Pending work

### 3.1 Phase 0 leftovers

| Item | Why it matters |
|---|---|
| Passkeys (WebAuthn) as a second factor | Phishing-resistant, and the plan's preferred factor |
| `docs/connector-openapi.yaml` | The written contract for future products. Today the contract is only `packages/platform-connector/src/contract.ts` |
| Approvals (`Approval` model and inbox) | Lets a second admin approve price publishing, large refunds, Super Admin grants and user deletion |
| Publish `@da-orbit/platform-connector` | Products use copied verifiers today: three Express copies (`platform-token.ts`) and one `jose` version in Pexlora. The package needs a build step (its imports have no `.js` extensions) before Node services can install it |
| An email sender for invites | Invite links are copied by hand today |

### 3.2 Phase 1, second half

| Item | Details |
|---|---|
| Payment ledger | `LedgerEntry` model. Razorpay and Cashfree webhooks to the console, a third webhook URL on the shared account, classified by `notes.app`. INR equivalent from Quantalog's FX snapshot |
| Product events | `/api/ingest/events` in the console, verified with each product's own key (`signProductRequest` / `verifyProductRequest` already exist in the package). A `PlatformOutbox` in each product, drained inside existing cron ticks. Events: `user.created`, `user.deleted`, `user.status_changed`, `subscription.changed`, `payment.*`, `catalog.applied` |
| Subscription mirror | `SubscriptionMirror` fed by events, so lists don't need a live call |
| Daily metric snapshots | `MetricSnapshot`, computed inside an existing Cloudflare worker tick (the account is at its trigger limit) or by Vercel Cron on the console project. This enables trend charts |
| Nightly reconciliation | Compares counts and checksums per product, plus gateway against ledger |
| Background health checks | Health is only checked when someone clicks **Check Connection** |
| Charts on the overview | Sign-ups and revenue over time, once snapshots exist |
| Product-side audit of connector calls | Products don't yet log who called them through the connector |

### 3.3 Phase 2: safe actions

Done for Quantalog (needs a Quantalog deploy, then **Check Connection** so the console sees the `user-actions` capability, and `npm run db:seed` here to show it as planned):

- `real-ana-be`: `modules/admin/user-actions.service.ts` holds the logic, used by both `/api/admin` and new `/api/platform/v1` routes: `POST /users/:id/two-factor/reset`, `POST /users/:id/screen-lock/reset`, `PUT /users/:id/audience`, `PUT /users/:id/role` (user or admin only), `DELETE /users/:id`, `POST /workspaces/:id/site-slots`.
- Console: a **Manage** menu on the user panel and profile, and **Add Site Slot** on workspaces. Every action is written to the audit log, including failures. Re-confirming with a code before sensitive actions is switched off (`STEP_UP_REQUIRED` in `src/config/site.ts`); sign-in still needs the authenticator code. Delete needs the email typed in.
- Suspend and reactivate: `User.status` in Quantalog. Suspending revokes every session, and `signToken` refuses new sessions for a suspended account.
- Quantalog's own admin tools are reachable at `/api/platform/v1/admin/*` (`http/middleware/platform-admin-gate.ts`). The gate maps each method and path to one console permission and refuses everything else, so impersonation and super-admin grants stay inside Quantalog. Console pages: Email, Plans, Add-on packs, Coupons, Referrals, Demo, Database, System alerts, Status page (`src/app/(console)/quantalog/*`, `src/features/quantalog/*`).
- New permission `users:email`. Run `npm run db:seed` so the Super Admin role gets it.
- Open as user: the console asks Quantalog for a one-time sign-in link (`POST /users/:id/impersonation`, 60 seconds, single use through the replay store). `GET /api/auth/impersonation/handoff` signs the browser in as that person and keeps the admin's own Quantalog session for Exit. Impersonation tokens now carry a `jti` with a `Session` row, so they can be revoked (this also fixes security finding 2).
- The Quantalog users table in the console uses Quantalog's admin list: avatars, role, internal/external, workspaces, sites, events, the Internal/External and Users/Admins filters, page numbers, and the same row actions as Quantalog's admin.
- Not yet: Pexlora actions and Reviews, product-side audit rows for these calls (Quantalog logs them to the console only), idempotency keys.

Still to do:

| Item | Product changes needed |
|---|---|
| Suspend, reactivate, deactivate users | Add `User.status` in Quantalog (check in `requireAuth`, revoke `Session` rows) and Pexlora (check in `getCurrentUser`, bump `sessionVersion`) |
| Revoke a user's sessions | Connector endpoint in both products |
| Change product roles | Quantalog `changeUserRole`, Pexlora `setUserRole` |
| Pexlora custom limits and usage reset | Reuse `setUserLimits` and `resetUserUsageToday` |
| Reset 2FA or screen lock (Quantalog) | Reuse the existing admin handlers |
| Assign a plan manually | Quantalog: a new `admin_grant` gateway built on the zero-amount `coupon` path. Pexlora: a zero-amount `Purchase` plus `grantPurchase` |
| Extend a period, add credits or site slots | Generalise Quantalog's site-slot grant |
| Cancel auto-renew on someone's behalf | Quantalog `auto-renew.ts` |
| Refunds | Pexlora's `revokePurchase` exists. Quantalog needs a `refunded` status and revoke logic: a full refund reverses what the purchase granted, a partial refund only updates the ledger (decision 4) |
| Command queue with retries | `AdminCommand` model, idempotency keys, a failed-commands list in the UI |
| Manual account link and unlink | Requires `users:link`. Today linking is only automatic by email |
| Impersonation (Quantalog) | Only after fixing the missing `jti` in its impersonation tokens |

### 3.4 Phase 3: central pricing

Done for Pexlora, console side only:

- Models `CatalogPlan`, `PlanVersion`, `Promotion`, `CatalogRelease`, `FxRate` (`server/db/models`). Logic in `server/catalog`: `catalog.service.ts` (import, price edits, offers, FX sync, page data), `release.service.ts` (builds the published catalogue, sha256 checksum, monotonic version, skips a release when nothing changed), `fx.service.ts` (exchangerate-api.com, `EXCHANGERATE_API_KEY`, the same provider as real-ana-be), `fx-math.ts` (USD = INR × rate, rounded up to .99).
- `npm run db:seed` imports Pexlora's pro-7, pro-30, pro-365 and lifetime passes and the Christmas offer (`config/catalog-seeds.ts`) as v1. It runs once; later seeds skip it.
- Console page **Pexlora → Plans and offers** (`/pexlora/plans`): exchange rate, published version, one card per pass (INR is edited, USD follows the rate), recent versions per pass, offers (percent, start and end in IST, on/off), release history. Saving a price needs `plans:edit`, offers `promotions:edit`, **Re-price from Exchange Rate** `plans:publish`. Every change is audited (`catalog.*`).
- Daily cron: `vercel.json` calls `GET /api/cron/fx-sync` at 02:30 UTC with `CRON_SECRET`. A plan gets a new version only when its USD price actually changes.
- Public read: `GET /api/distribution/pexlora/catalog` returns `{ version, checksum, token }`. `token` is an ES256 JWT (`iss` da-super-admin, `aud` pexlora, `sub` catalog, 30 days) signed with the console key, so Pexlora can verify it with the `PLATFORM_PUBLIC_KEYS` it already has. `ETag` is the checksum, cached for 60 seconds.

Still to do for Pexlora: the catalogue client in Pexlora (pull, verify, keep last-known-good, fall back to code), currency choice at checkout, and acking the version it enforces. The firewall on `admin.daorbit.in` must let `/api/distribution/*` and `/api/cron/*` through.

- Import Quantalog's plan catalogue, DB prices, add-ons, coupons and app prices, and Pexlora's `config/plans.ts` and `config/offers.ts`, as version 1.
- Models: `CatalogPlan`, `PlanVersion`, `Promotion`, `CatalogRelease`. Keep price history and don't overwrite anything.
- **Limits are managed here (decision 1).** Each product keeps a limit schema with upper bounds in its own code. Raising limits that cost money needs approval.
- Products read the published release (cache, then last-known-good in their own database, then code defaults) and confirm which version they're enforcing.
- Trials: Quantalog needs a `trialing` status handled by the `plan-expiry` cron. Pexlora can use a time-bound grant.
- Razorpay plan ids can't be edited. A new recurring price creates a new Razorpay plan, and existing subscriptions move only on purpose.
- Flag any payment that doesn't match the published price.

### 3.5 Phase 4: configuration and product tools

- Feature flags (`FeatureFlag`), maintenance mode and announcements (`ProductConfig`), global settings. In Quantalog these must reach the browser through a response it already loads, never a new startup request.
- Enforce the product status that's recorded today (active, maintenance, disabled). It's saved and audited but not yet applied by any product.
- Move Quantalog's existing admin tools behind the connector: status page incidents, email broadcasts, DB storage stats, Workers AI usage, ops alerts, demo limit and referrals.
- Email and notification settings, and security alerts to Telegram through Quantalog's ops-alert channel.

### 3.6 Phase 5: hardening and retirement

- Approvals inbox, security alerts, reconciliation reports, CSV exports (`payments:export`, `audit:export`).
- Remove Quantalog's `features/admin` and Pexlora's `/dashboard/admin` section by section, once each has an equivalent here (decision 3).
- Tests: unit tests for RBAC, the audit chain and token verification, plus end-to-end tests for sign-in and invites. There are no tests yet.

### 3.7 Phase 6: DA Orbit ID

- An OIDC provider built on `Person`, with "Sign in with DA Orbit" next to the existing logins in Quantalog and Pexlora (decision 5).

---

## 4. Known issues and technical debt

### In the console

| Issue | Impact | Fix |
|---|---|---|
| `loadOverview` still loads admin, invite and audit counts that the overview no longer shows | A few unused queries | Remove the unused fields |
| Product status is recorded but not enforced | Switching a product to maintenance changes nothing yet | Phase 4 |
| Linked accounts only appear after the other product's account has been seen in a search or profile | "Other products" can be empty for a while | Product events (phase 1, second half) |
| The circuit breaker lives in memory per serverless instance | Each instance learns about failures separately | Acceptable. Move to Mongo if it matters |
| No automated tests | Changes rely on manual checks | Phase 5 |

### In the products (from the phase 1 work)

| Issue | Where | Fix |
|---|---|---|
| Connector code not type-checked yet | Quantalog, DA Forms, Invoicing | Run `tsc` before deploying |
| Active-user count scans `Session.lastSeenAt` without an index | Quantalog `modules/platform/metrics.service.ts` (cached for 5 minutes) | Add an index, or use snapshots |
| Every account is reported as `status: "active"` and `emailVerified: true` | Quantalog and Pexlora | `emailVerified` is correct because both verify at sign-up. Status changes in phase 2 |
| Replay protection is per instance | DA Forms and Invoicing (read-only endpoints) | Move to MongoDB when they get write endpoints |
| Copied token verifiers | Four products | Publish the connector package |

### Security findings in the products, not yet fixed

1. Quantalog compares its internal bearer secrets with `!==` (`forms-internal.ts`, `invoices-internal-auth.ts`). Use `timingSafeEqual`.
2. Quantalog impersonation tokens have no `jti`, so they can't be revoked during their one hour.
3. Quantalog logs admin user deletion, 2FA reset, screen-lock reset, audience change, site-slot grants, and price, add-on and coupon edits only to the console. Pexlora doesn't audit admin actions at all.
4. Quantalog overwrites prices with no history (`PUT /api/admin/billing/plans/:slug`).
5. Pexlora's owner is a hard-coded email in `config/roles.ts`.

---

## 5. Running it locally

| Step | Command |
|---|---|
| Install | `npm install` |
| Secrets | `.env` holds `SUPER_ADMIN_MONGODB_URI`. `.env.local` holds `SESSION_SECRET`, `ENCRYPTION_KEY`, `IP_HASH_SALT`, `APP_URL`, `PLATFORM_SIGNING_KID` and `PLATFORM_SIGNING_KEY`. See `.env.example` |
| Keys | `npm run keys:generate` (the public half is also saved in `keys/public.txt`, which is gitignored) |
| Seed | `npm run db:seed` |
| First admin | `npm run admin:create -- --email you@example.com`, then open the printed link |
| Start | `npm run dev` (port 5780) |
| Checks | `npm run typecheck`, `npm run lint`, `npm run build` |

Local product ports for **Products → API base URL**:

| Product | URL |
|---|---|
| Quantalog API | `http://localhost:4000` |
| Pexlora | `http://localhost:5778` |
| DA Forms API | `http://localhost:8081` |
| Invoicing API | `http://localhost:8082` |

Each product also needs `PLATFORM_PUBLIC_KEYS` in its local `.env`. It has already been added to Quantalog, DA Forms, Invoicing (`.env`) and Pexlora (`.env.local`).

## 6. Adding a new product later

1. Add it to `PRODUCT_SEEDS` in `src/config/products.ts` and its key to `PRODUCT_KEYS` in the connector package, then run `npm run db:seed`.
2. In the product, add `/api/platform/v1` with at least `capabilities` and `health`, verifying tokens with audience = the product key.
3. Implement the endpoints for each capability it declares (`users`, `billing`, `payments`, `metrics`), returning the shapes in `packages/platform-connector/src/contract.ts`.
4. Add `PLATFORM_PUBLIC_KEYS` to its environment, set its base URL in the console, and click **Check Connection**.
