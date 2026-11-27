# DA Orbit Super Admin: architecture review and implementation plan

Status: review complete, nothing implemented. Reviewed 2026-11-27 from source.

Repositories reviewed:

| Product | Repository | Stack | Notes |
|---|---|---|---|
| Pexlora | `D:\personal-code\pexlora` | Next.js 16.4, React 19, Mongoose 9, Tailwind 4 | Standalone product, own accounts |
| Quantalog | `D:\personal-code\ana-plus-forms\real-time-analytics` (`real-ana-be`, `real-ana-fe`, `quantalog-lp`) | Express 4 + Mongoose 9 (Vercel serverless), React 19 + Vite + Mantine 9 + RTK Query | Live with real users since 2026-10-06 |
| DA Forms | `D:\personal-code\ana-plus-forms\da-forms` | Express + TS backend, React + Mantine frontend | A service inside Quantalog ("Lead capture") |
| Invoicing | `D:\personal-code\ana-plus-forms\invoice-generator` | Express + TS backend, React + Mantine frontend | A Quantalog app ("Invoicing") |

`D:\personal-code\da-orbit\invoice-generator` is a different, older project: a Vite frontend with no backend, last commit 2025-10-12. It is not the live Invoicing product. This plan ignores it.

---

## 0. What the code shows that changes the brief

1. **There are two identity systems, not four.** Quantalog and Pexlora each have their own users, passwords, Google sign-in, sessions and roles. DA Forms and Invoicing have **no user model and no login at all**. Both trust a one-hour HMAC "workspace token" that Quantalog signs (`workspaceId.expiresAt.actorId.signature`), and every record they store is keyed by a Quantalog `workspaceId` string. So a "DA Forms user" is a Quantalog workspace that uses Lead capture, and an "Invoicing user" is a Quantalog workspace with `apps.invoicing` unlocked.
2. **Billing for DA Forms and Invoicing already lives in Quantalog.** DA Forms reads its plan limits from Quantalog (`GET /api/internal/forms/limits/:workspaceId`, cached 60s). Invoicing is a one-time paid app unlock stored on the Quantalog workspace (`apps.invoicing.paidAt`). Neither service has pricing of its own.
3. **Money collected through DA Forms is not DA Orbit revenue.** DA Forms payment fields charge a workspace's *own* Razorpay, Cashfree or PayU keys (`workspaceSettings.model.ts`, encrypted). That money belongs to our customers. The Super Admin can show it as customer GMV but must never count it as our revenue.
4. **Quantalog already has a large admin area** (`/api/admin/*` plus `features/admin` in the dashboard): user list, user overview, per-user billing, impersonation, 2FA and screen-lock reset, role changes, deletion, plan prices, FX sync, add-on packs, coupons, referrals, status-page incidents, email broadcasts, DB stats, ops alerts and the demo limit. Pexlora has a smaller one (stats, users, role, custom limits, usage reset, delete, review moderation). The Super Admin should **reuse the services behind these screens**, not rebuild them.
5. **Quantalog chose on purpose to keep plan quotas in code.** `plans.catalog.ts` and `orbit-plans.catalog.ts` say so: "quotas that can be edited from an admin form are quotas that drift, and here a drifted quota is a bill from a model provider". Only prices are in the database. Your brief asks to manage features and limits without deploys. That conflicts with this decision. **Decided (section 14): limits are managed from the Super Admin**, as versioned plans with upper bounds kept in product code (section 3.4).
6. **Neither product can suspend an account today.** Neither `User` model has a status field, and neither auth path checks one. Suspend and deactivate need small changes inside each product.
7. **One Razorpay account serves both products.** Pexlora tags its orders `notes.app = "pexlora"` and ignores other webhooks. Quantalog orders carry `userId`, `workspaceId`, `planSlug` and `cycle`, but no `app` tag. This makes a central payment ledger cheap to build (section 8.5), once Quantalog starts tagging its orders.

---

## 1. Existing architecture of each product

### 1.1 Pexlora

- One Next.js 16 App Router app is both frontend and backend: route handlers in `src/app/api/*` and server actions in `src/actions/*`. Deployed on Vercel in `bom1`.
- MongoDB through Mongoose, database `pexlora` (`MONGODB_DB_NAME`).
- Models: `User`, `Purchase`, `Usage` (daily counters, 48h TTL), `PendingSignup`, `PasswordReset`, `RateLimit`, `Review`, `SiteStat`.
- Product: browser and server image, PDF and text tools, plus Orbit AI features on Cloudflare Workers AI with a site-wide neuron budget.
- **It has no HTTP API for other services.** Admin work is done only through server actions (`actions/admin.ts`, `actions/admin-reviews.ts`) behind `requireSuperAdmin()`.

### 1.2 Quantalog

- `real-ana-be`: Express 4, TypeScript ESM, Mongoose 9, Vercel serverless. Domain logic in `src/modules/*` (identity, workspace, billing, admin, audit, security, status, referrals, orbit, and the product areas). Routes in `src/http/routes/*`.
- `real-ana-fe`: React 19, Vite, Mantine 9, RTK Query. It embeds DA Forms and Invoicing in iframes.
- `quantalog-lp`: Next.js 15 marketing site and docs. It reads public plan prices from `GET /api/public/plans`.
- Scheduled work: Cloudflare Workers in `real-ana-be/workers/*-cron` call `/api/cron/*` with `Bearer CRON_SECRET`. **The Cloudflare account is at its trigger limit**, so new scheduled work has to run inside an existing tick.
- Tenancy: `User` → `Membership` (owner, admin, editor, viewer) → `Workspace`. The workspace is the unit that is sold: `Subscription` has a unique `workspaceId`.

### 1.3 DA Forms

- Express + TS backend, React + Mantine frontend, own MongoDB (`MONGODB_URI`).
- Models: `form`, `submission`, `booking`, `appConnection`, `workspaceSettings` (payment gateway keys), `calendarConnection`, `sheetsConnection`, `formSheet`, `formView`, `formDailyView`, `upload`. All keyed by `workspaceId: String`.
- Inbound auth: `requireWorkspaceToken` (HMAC with `FORMS_SERVICE_SECRET`) for workspace routes, and `requireBearerSecret(FORMS_SERVICE_SECRET)` for `/api/internal/*`.
- Outbound to Quantalog: `lib/quantalog.ts` for limits, branding, AI, bell, Telegram, WhatsApp, audit and submission counting.

### 1.4 Invoicing (invoice-generator)

- Express + TS backend, React + Mantine frontend, own MongoDB (database `invoices`).
- Models: `business-profile`, `customer`, `item`, `invoice`, `quotation`, `counter`, `email-outbox`, `fx-rate`. All keyed by `workspaceId: String`.
- Routes: invoices, quotations, customers, items, reports (overview, receivables, sales, payments, GST), settings, Orbit AI, public share links, cron, internal (workspace purge) and forms-internal (paid-response invoices from DA Forms).
- No plan limits yet. The only gate is the Quantalog app unlock. "Plan limits through `/api/internal/invoices/*`" is on its roadmap.

---

## 2. Current authentication and user management

| | Pexlora | Quantalog | DA Forms / Invoicing |
|---|---|---|---|
| User store | `User` (name, email, passwordHash, googleId, role, limits, plan, sessionVersion) | `User` (email, passwordHash, googleId, linkedinId, githubId, role, audience, TOTP, PIN, lockout fields) | none |
| Sign-up | Email plus a 6-digit code (`PendingSignup`), or Google | Email verification (`PendingSignup`), Google, LinkedIn, GitHub | n/a |
| Session | HS256 JWT cookie (`jose`), 7 days, `sessionVersion` for sign-out everywhere | JWT (`jsonwebtoken`), 7 days, with a `jti` checked against the `Session` collection (revocable, `lastSeenAt`) | Workspace token, 1 hour |
| 2FA | none | TOTP with backup codes, screen-lock PIN | n/a |
| Platform roles | `user`, `super_admin` (owner email hard-coded in `config/roles.ts`) | `user`, `admin`, `super_admin` | n/a |
| Tenant roles | none | `owner`, `admin`, `editor`, `viewer` per workspace | taken from the token's actor |
| Account status | none | none (only `loginLockedUntil` after failed logins) | n/a |
| Activity | none stored (`Usage` keeps only 48h of counters) | `Session.lastSeenAt`, `AuditLog` (workspace scoped, 400-day TTL) | Audit events forwarded to Quantalog |
| Admin guard | `requireSuperAdmin()` in pages, `getSuperAdmin()` re-checked in every action | `requireAuth` + `requireAdmin`, plus `requireSuperAdmin` on most routes; blocked while impersonating | n/a |

What this means for the Super Admin:

- The Super Admin must have **its own administrator accounts**. Reusing product users would make every product's account security a path into all products.
- Cross-product identity can only be linked by **verified email**. Both products verify email before creating an account.
- "Active users" works for Quantalog (`Session.lastSeenAt`). Pexlora needs a new `lastActiveAt` field, updated at most once an hour from `consumeQuota`.

---

## 3. Existing pricing and subscription architecture

### 3.1 Quantalog

- **Plan catalogue in code** (`modules/billing/plans.catalog.ts`): `free`, `starter`, `pro`, each with about 50 quotas and flags. A second, separate ladder for Orbit AI is in `modules/orbit/orbit-plans.catalog.ts`. A workspace carries both (`Subscription.planSlug` and `orbitPlanSlug`).
- **Prices in the database** (`Plan` model): `priceMonthly` and `priceYearly` per currency (`INR`, `USD`) plus `razorpayPlanIds`. Edited by `PUT /api/admin/billing/plans/:slug`. A missing row means price 0. FX re-pricing: `POST /api/admin/billing/plans/sync-currency` and the `fx-sync` cron.
- **Price lock** (`price-lock.ts`): workspaces that paid before 2026-09-27 keep the legacy INR prices. The legacy prices are hard-coded.
- **Subscription** (one per workspace): `status` is `active` or `expired`, `cycle` is `monthly` or `yearly`, plus the period, Razorpay auto-renew fields (`razorpaySubscriptionId`, `renewalStatus`, `nextChargeAt`) and all usage counters and add-on credits.
- **Purchases**: `PlanPurchase`, `AddonPurchase`, `AppPurchase`. Gateways are `razorpay`, `cashfree` and `coupon` (a zero-amount path). Status is `created`, `paid` or `failed`. **There is no `refunded` status and no refund handling.** Receipt numbers are assigned when a payment is credited.
- **Add-on packs** (`AddonPack`, editable in admin), **coupons** (`Coupon`, percent off only, admin and referral owned), **paid apps** (`PAID_APPS`, `AppPrice`, default ₹599, one-time unlock).
- **Usage history**: `UsageMonth` per workspace per month.
- **Expiry**: the `plan-expiry` cron, renewal reminders (`expiry-reminder.ts`) and auto-renew webhooks (`subscription.*` events).
- **Enforcement**: `quota.service.ts` and `feature-limits.ts`, returning the `planLimit()` 402 shape (`quota_exceeded` or `plan_required`). DA Forms gets the same limits through `/api/internal/forms/limits`.
- **Trials do not exist.**

### 3.2 Pexlora

- **Everything is in code** (`config/plans.ts`): `pro-30` ₹99, `pro-365` ₹499, `pro-lifetime` ₹1,499, `PRO_LIMITS`, and batch and size perks. Seasonal offers are in `config/offers.ts`. Free limits are in `config/limits.ts`.
- One-time passes, no subscriptions. `Purchase` is `created`, `paid`, `failed` or `refunded`. `recomputePlan()` rebuilds `User.plan` from paid purchases (extensions stack, refunds revoke).
- Razorpay REST with HMAC checks. The webhook handles `payment.captured`, `order.paid`, `payment.failed` and full refunds (`refund.processed`).
- Per-user overrides: `User.limits.files` and `User.limits.ai`, set by the super admin.
- **Any price change needs a deploy.**

### 3.3 DA Forms and Invoicing

- DA Forms: no pricing. Limits come from Quantalog. Submissions are counted in Quantalog's `Subscription.formSubmissionsUsed` through `/api/internal/forms/submissions`. Paid-response invoices go to Invoicing.
- Invoicing: no pricing and no limits beyond the Quantalog app unlock.

### 3.4 What "central pricing" should mean, given the above

| Layer | Today | Proposed owner |
|---|---|---|
| Prices, currencies, cycles | Quantalog DB (`Plan`, `AppPrice`, `AddonPack`); Pexlora code | **Super Admin catalogue**, published to products |
| Coupons, promotions, seasonal offers | Quantalog DB (`Coupon`); Pexlora code (`offers.ts`) | **Super Admin** |
| Trials | none | **Super Admin** defines; products enforce |
| Plan names, descriptions, marketing feature lists | Code in both | **Super Admin** |
| Quotas and flags (what a plan *does*) | Code in both | **Versioned plans in the Super Admin**, validated against a schema and upper bounds that stay in product code (decided, section 14) |
| Enforcement | Product code | **Stays in products**, always |

The products keep enforcing limits. The Super Admin only decides the numbers, through a published, versioned catalogue.

---

## 4. Existing APIs and models that can be reused

### Quantalog (`real-ana-be`)

| Need | Reuse |
|---|---|
| User list and search | `GET /api/admin/users` logic: grouped queries for workspaces, sites, events and best plan |
| User profile | `adminUserOverview()` (`modules/admin/user-overview.service.ts`) |
| Per-user billing | `accountBillingSummary()` → `quotaSummary()` per workspace |
| Role change | `changeUserRole()` (`modules/admin/user-role.service.ts`), `hasOwnershipFactor` and `rejectUnconfirmed` for step-up |
| Delete account | `deleteUserAccount()`, which already cascades to DA Forms and Invoicing through `purgeWorkspaces()` |
| 2FA and screen-lock reset, impersonation | existing handlers in `routes/admin.ts` |
| Plans and prices | `listResolvedPlans()`, `getResolvedPlan()`, `Plan`, `repriceAllPlans()`, `getCachedRates()` |
| Add-ons, coupons, paid apps | `AddonPack`, `Coupon`, `listAppPrices()`, `unlockApp()` |
| Free activation path | the `coupon` gateway branch in `billing.ts` (base for "admin grant") |
| Quota math | `quota.service.ts`, `featureUsage()`, `UsageMonth` |
| Health | `modules/status` (probes, components, incidents), `GET /api/public/status` |
| Audit | `recordAudit()`, `AuditLog` (indexed by `actorId`) |
| Ops alerts to Telegram | `infra/monitoring/ops-alert.ts`, `ops-alert-settings.ts` |
| FX rates | `fx.ts` snapshot, also served to Invoicing at `/api/internal/invoices/fx` |
| Mail | `infra/mail/mailer.ts` (bulk and one-off) |
| Service auth pattern | `forms-workspace-token.ts`, `invoice-workspace-token.ts` |

### Pexlora

| Need | Reuse |
|---|---|
| User list, profile, stats | `services/admin.service.ts`: `listAdminUsers`, `getAdminUser`, `getAdminStats`, `listAdminPurchases` |
| Role, limits, usage reset, delete | `setUserRole`, `setUserLimits`, `resetUserUsageToday`, `deleteUserAccount` |
| Payments | `services/payment.service.ts`: `grantPurchase`, `revokePurchase`, `recomputePlan`, `listBillingHistory` |
| Razorpay helpers | `lib/payments/razorpay.ts` |
| Rate limiting | `services/rate-limit.service.ts` |
| Effective limits | `lib/auth/roles.ts`: `effectiveLimits`, `effectiveRole` |

### DA Forms and Invoicing

| Need | Reuse |
|---|---|
| Service auth | `requireBearerSecret` middleware on their `/api/internal/*` routers |
| Health | `health.route.ts` in both |
| Workspace purge | `DELETE /api/internal/workspaces/:id` in both |
| Metrics | DA Forms analytics and pipeline summaries (already read by Growth Radar); Invoicing `reports/*` services (overview, sales, payments) |

---

## 5. Missing functionality

| Area | Missing today |
|---|---|
| Identity | Cross-product person mapping; account status (suspend, deactivate) in both products; `lastActiveAt` in Pexlora |
| Admin platform | Admin accounts outside the products, RBAC beyond `admin` and `super_admin`, product-scoped roles, admin activity log |
| Audit | Quantalog logs user deletion, 2FA reset, audience change, site slots, price, add-on and coupon edits only to `console.log`. `AuditLog` has no `admin.*` or `billing.*` actions. Pexlora admin actions are not audited at all. |
| Pricing | Price history (`Plan.updateOne` overwrites), trials, flat-amount discounts, scheduled price changes, Pexlora prices outside code, plan versioning and grandfathering |
| Subscriptions | Cross-workspace subscription list and filters, manual plan assignment (the Quantalog admin can only grant site slots), period extension, cancelling auto-renew on someone's behalf |
| Payments | A global payments list, a revenue dashboard, refund handling in Quantalog, a failed-payment queue, reconciliation against the gateway |
| Products | Product registry, enable and disable, maintenance mode, feature flags across products, product health in one view |
| Config | Global settings outside each product's env, email and notification settings in one place |
| Integration | A service-to-service admin API on Pexlora, DA Forms and Invoicing; a standard contract across products |

---

## 6. Proposed Super Admin architecture

### 6.1 Recommendation: a control plane with product connectors

```
                         ┌──────────────────────────────────────────┐
  Admins ── HTTPS ──────▶│  Super Admin (Next.js, own domain)        │
  (TOTP / passkey)       │  UI + server actions + route handlers     │
                         │  ┌──────────────┐  ┌───────────────────┐  │
                         │  │ Admin auth,  │  │ Catalogue, flags, │  │
                         │  │ RBAC, audit  │  │ config publisher  │  │
                         │  └──────────────┘  └───────────────────┘  │
                         │  ┌──────────────┐  ┌───────────────────┐  │
                         │  │ Connector    │  │ Event ingest,     │  │
                         │  │ clients      │  │ ledger, snapshots │  │
                         │  └──────┬───────┘  └─────────▲─────────┘  │
                         │   Super Admin DB (own MongoDB database)   │
                         └─────────┼────────────────────┼────────────┘
              signed admin calls   │                    │  signed events,
              (ES256 JWT, scoped)  │                    │  catalogue pulls
       ┌───────────────┬───────────┴───┬────────────────┼──────────────┐
       ▼               ▼               ▼                │              │
  ┌──────────┐   ┌───────────┐   ┌───────────┐          │       Razorpay / Cashfree
  │ Pexlora  │   │ Quantalog │   │ DA Forms  │ ◀─ Quantalog ─▶ Invoicing    (3rd webhook
  │ /api/    │   │ /api/     │   │ /api/     │   (existing     /api/          to ledger)
  │ platform │   │ platform  │   │ internal/ │    internal     internal/
  │ /v1      │   │ /v1       │   │ platform  │    routes)      platform
  └──────────┘   └───────────┘   └───────────┘                └──────────┘
   own DB          own DB           own DB                       own DB
```

**Why:** each product stays the source of truth for its own users, subscriptions and payments, and keeps its business rules: `recomputePlan`, quota math, purge cascades, webhook idempotency. The Super Admin never writes to a product database. It asks the product, through a small, versioned, audited API, to do things the product already knows how to do.

**How it works with the existing apps:**

- Quantalog gets a new router, `/api/platform/v1`, mounted next to `/api/admin`. It calls the same services as the existing admin routes. The existing admin keeps working while sections move over.
- Pexlora gets route handlers under `src/app/api/platform/v1/*` that call `services/admin.service.ts` and `services/payment.service.ts`.
- DA Forms and Invoicing get read-only `/api/internal/platform/*` endpoints for health and metrics. Everything about their accounts and billing is read **through Quantalog**, which owns it.

### 6.2 Options considered and rejected

| Option | Why not |
|---|---|
| Super Admin connects to all four databases directly | It bypasses business logic (Pexlora `recomputePlan`, Quantalog purge cascades), couples the Super Admin to four schemas that change often, and one leaked connection string exposes all data. Quantalog already stores extra DB URIs for read-only storage stats (`admin.dbConnections`); keep that for storage stats only. |
| One shared database and one auth system for all products | Forces a migration of live Quantalog users and Pexlora users, merges different session and role models, and your brief warns against it. Nothing in the code needs it. |
| A separate central billing and payment service that products call at checkout | Both checkouts work, are idempotent and are live. Moving money flows is the riskiest change you could make, for little gain, because the Razorpay account is already shared. A ledger that observes payments gives the same visibility (section 8.5). Reconsider when a third product sells plans. |
| Reusing Quantalog `/api/admin` from the Super Admin | It depends on a Quantalog user session and cookie, `dashboardCors` only allows the dashboard origins, and it ties Super Admin admins to Quantalog accounts. |

### 6.3 Should there be a central management database? Yes, for platform data only

It holds what belongs to no single product: admins, roles, audit, product registry, person links, catalogue, flags and config, the payment ledger, metric snapshots and the command and event logs. It uses its own MongoDB database and its own least-privilege DB user. It can sit on the same Atlas cluster, in the same region as the products (`bom1` / Mumbai). Mongoose keeps it consistent with every other repo.

---

## 7. Recommended database design (Super Admin DB)

Mongoose models. `_id` is an ObjectId unless noted. Every collection has `createdAt` and `updatedAt`.

### 7.1 Admin identity and access

```
Admin            { email (unique, lowercased), name, passwordHash, totpSecretEnc, totpEnabled,
                   passkeys[{ credentialId, publicKey, counter, label }], status: active|disabled,
                   lastLoginAt, failedLogins, lockedUntil, createdBy }
AdminSession     { adminId, jti (unique), ip, userAgent, lastSeenAt, stepUpAt, revokedAt,
                   expiresAt (TTL) }
Role             { key (unique), name, description, system: bool,
                   permissions: [string] }
RoleAssignment   { adminId, roleId, scope: { products: [productKey] | "*" }, grantedBy, expiresAt? }
Approval         { action, payload, requestedBy, status: pending|approved|rejected|expired,
                   decidedBy, decidedAt, expiresAt }
```

### 7.2 Products and identity mapping

```
Product          { key (unique: "pexlora", "quantalog", "da-forms", "invoicing"), name,
                   kind: standalone|hosted, hostProductKey?,
                   baseUrl, connectorVersion, capabilities: [users|billing|payments|metrics|config|health],
                   status: active|disabled|maintenance, signingKid, publicKeyPem (product → us),
                   healthUrl, lastHealth: { ok, latencyMs, at, error } }
Person           { primaryEmail (unique), displayName, emails: [string], status, notes, mergedInto? }
ProductAccount   { personId, productKey, externalId (unique per product), email, emailVerified,
                   linkMethod: auto_email|manual, linkedBy?, snapshot: { name, plan, status,
                   createdAt, lastActiveAt }, syncedAt }
```

DA Forms and Invoicing have no `ProductAccount` rows. Their access shows up as `ProductAccount(quantalog).snapshot.workspaces[].apps`.

### 7.3 Catalogue and pricing

```
CatalogPlan      { productKey, key ("starter", "pro-365"), ladder ("analytics" | "orbit" | "pass" | "app"),
                   status: draft|active|retired, sortOrder }
PlanVersion      { planId, version (int), name, description, marketingFeatures: [string],
                   limits: { ...validated against the product's limit schema },
                   prices: [{ currency, cycle: monthly|yearly|once, amountMinor }],
                   trialDays?, gatewayRefs: { razorpayPlanIds }, effectiveFrom, publishedBy, notes }
Promotion        { code?, kind: percent|amount, value, appliesTo: { productKey, planKeys[] },
                   startsAt, endsAt, maxUses, uses, status, source: admin|referral|seasonal }
CatalogRelease   { productKey, version (monotonic), planVersionIds[], promotionIds[],
                   checksum, publishedBy, publishedAt, ackedAt?, ackedVersion? }
```

Price history is the list of `PlanVersion` rows plus `CatalogRelease`. Nothing is overwritten.

### 7.4 Subscriptions, payments and metrics (read models, never authoritative)

```
SubscriptionMirror { productKey, externalId, subjectType: workspace|user, subjectId, personId?,
                     planKey, planVersion?, status: trialing|active|expired|cancelled|past_due,
                     cycle, currentPeriodEnd, autoRenew, renewalStatus, syncedAt }
LedgerEntry        { gateway, gatewayPaymentId (unique per gateway), orderId, productKey,
                     kind: plan|addon|app|pass|refund, status: paid|failed|refunded|partially_refunded,
                     amountMinor, currency, amountInrMinor, fxRate, subjectId, personId?,
                     source: webhook|product_event|reconcile, occurredAt, raw (trimmed) }
MetricSnapshot     { productKey, day (YYYY-MM-DD), metrics: { users, newUsers, activeUsers,
                     paidSubjects, revenueInrMinor, ... }, computedAt }
```

### 7.5 Config, flags, audit, sync

```
FeatureFlag      { key, productKey | "*", description, rules: [{ match, value }], default, version }
ProductConfig    { productKey, version, maintenance: { on, message, allowAdmins }, announcements[],
                   settings: Mixed (validated per product), publishedBy, publishedAt }
GlobalSetting    { key (unique), value, updatedBy }
AuditEvent       { at, actor: { type: admin|system|product, id, email }, action, product?,
                   target: { kind, id, label }, before?, after?, reason?, ip, userAgent,
                   requestId, outcome: ok|denied|failed, prevHash, hash }
AdminCommand     { idempotencyKey (unique), productKey, command, payload, requestedBy,
                   status: pending|sent|succeeded|failed|dead, attempts, lastError, nextAttemptAt }
InboundEvent     { eventId (unique), productKey, type, payload, receivedAt, processedAt }
```

`AuditEvent` is append-only and has no TTL. `hash = sha256(prevHash + canonical(event))`, so edits or deletions are detectable.

---

## 8. API communication strategy

### 8.1 The connector contract (`/platform/v1`)

One OpenAPI spec, kept in this repo. Each product implements the capabilities it declares.

| Capability | Endpoints |
|---|---|
| core | `GET /capabilities`, `GET /health` |
| users | `GET /users?q&status&cursor`, `GET /users/:id`, `GET /users/:id/activity?cursor`, `PUT /users/:id/status`, `DELETE /users/:id/sessions`, `PUT /users/:id/role`, `DELETE /users/:id` |
| billing | `GET /subscriptions?status&plan&cursor`, `GET /subscriptions/:id`, `POST /subscriptions/:id/assign`, `POST /subscriptions/:id/extend`, `POST /subscriptions/:id/cancel-renewal`, `PUT /users/:id/limits` (Pexlora) |
| payments | `GET /payments?status&from&to&cursor`, `POST /payments/:id/refund` |
| catalogue | `GET /catalog/effective` (what the product is enforcing now), `POST /catalog/ack` |
| metrics | `GET /metrics/summary?from&to`, `GET /metrics/timeseries?metric&from&to&bucket` |

Lists use cursors with a capped page size. Responses use one shape across products, so the UI never branches on the product.

### 8.2 Super Admin → product authentication

Every call carries a short-lived **ES256 JWT** signed by the Super Admin's private key:

```
{ iss: "da-super-admin", aud: "<productKey>", sub: "<adminId>", email, scopes: ["users:suspend"],
  jti, iat, exp: iat + 60, reason?, approvalId? }
```

- Products verify it with the Super Admin's **public** key (env `PLATFORM_PUBLIC_KEYS`, keyed by `kid` for rotation). A leaked product secret can never be used to forge admin calls, unlike the shared HMAC secrets in use today.
- Products store `jti` in a TTL collection to block replays, re-check `scopes` for each endpoint and write their own audit row with `impersonatorId = sub`.
- Mutations also send `Idempotency-Key`. Products store processed keys for 24h.
- This is a **new credential**. It does not reuse `FORMS_SERVICE_SECRET`, `INVOICE_SERVICE_SECRET` or `CRON_SECRET`, so the blast radius of each stays as it is.

### 8.3 Product → Super Admin

- **Events:** products POST to `/api/ingest/events`, signed with the product's own private key (`Product.publicKeyPem` verifies). Events: `user.created`, `user.deleted`, `user.status_changed`, `subscription.changed`, `payment.succeeded`, `payment.failed`, `payment.refunded`, `catalog.applied`. Each event has a unique `eventId`, and ingest is idempotent.
- **Delivery:** a transactional outbox in each product DB (`PlatformOutbox`). The product writes the event in the same operation as the change and sends it right away with `after()` (Next.js) or `waitUntil` (Express on Vercel). Unsent rows are drained by an **existing** cron tick: Quantalog's 5-minute `social-posts` tick, Pexlora through `/api/cron` called from that same worker. No new Cloudflare triggers.
- **Catalogue and config:** products pull `GET /api/distribution/:productKey/{catalog,config}` (signed, ETag). They cache the result in their own DB as last-known-good and in memory for 60s. The Super Admin sends a signed `catalog.published` ping so products refresh at once. The fallback order is: in-memory → last-known-good in the product DB → the defaults in product code. **If the Super Admin is down, every product keeps selling at the last published prices.**

### 8.4 Answers to the architectural questions in the brief

1. **Secure communication with four backends.** Asymmetric, scoped, 60-second JWTs, plus idempotency keys, plus jti replay protection, plus the product's own audit. DA Forms and Invoicing data comes through Quantalog where Quantalog owns it.
2. **Central management database.** Yes, for platform data only (section 6.3). Product data stays in product databases.
3. **Mapping users.** `Person` plus `ProductAccount`, linked automatically only when both sides have a verified email, with manual merge and unlink (audited). Quantalog accounts show their workspaces and which hosted apps (Lead capture, Invoicing) each uses.
4. **Pricing reaching products.** Versioned `CatalogRelease`s, pulled and cached by products, with a push ping. Products ack the version they enforce, and the UI shows "Pexlora on v12, published v13, waiting". Quantalog's `listResolvedPlans()` and Pexlora's `PLANS` and `checkoutPrice()` become readers of the cached release.
5. **Keeping subscriptions in sync.** Products are authoritative. Outbox events update `SubscriptionMirror` within seconds, and a nightly reconciliation compares counts and checksums per product and re-pulls differences.
6. **Stopping products from bypassing central pricing.** Checkout amounts are computed only server-side from the cached release, and every order stores `catalogVersion` and `planVersion`. The ledger compares every captured payment with the release price and flags mismatches. A product that has not acked the latest release raises an alert. Later, CI can check that no hard-coded price constants remain in product code.
7. **Products with separate auth.** Leave them separate. The Super Admin has its own admin auth. Person linking gives the cross-product view without merging logins. A shared "DA Orbit ID" (OIDC) can come later, and `Person` is the step towards it.
8. **One product failing.** Each connector call has a 4-second timeout and a per-product circuit breaker. UI sections fail independently, with their own error and loading boundaries, and fall back to the latest `MetricSnapshot` or mirror data with an "as of" time. Cross-product actions run as separate per-product steps and never as one transaction.
9. **Failures, retries, sync.** Mutations go through `AdminCommand` with exponential backoff (30s, 2m, 10m, 1h), a dead-letter state you can see and retry in the UI, and idempotency keys so retries are safe. Events and reconciliation cover the read side.
10. **Future DA Orbit products.** A product registry, declared capabilities, one OpenAPI contract and a shared package `@da-orbit/platform-connector` (next to `da-editor` in `da-npm-packages`) with JWT verification middleware for Express and Next.js, the outbox helper, the catalogue client and event types. Adding a product means registering it, generating keys, implementing the endpoints and declaring capabilities. The UI adapts to capabilities.

### 8.5 Payments: no central payment service, but a central ledger

- Register a third webhook URL on the shared Razorpay account (and Cashfree, which Quantalog uses) pointing at the Super Admin, and verify signatures there. Classify each payment by `notes.app`. **Change needed:** Quantalog must add `notes.app = "quantalog"` to the orders it opens in `billing.ts` (`openOrder` callers) and in auto-renew.
- Product events add the business meaning (which plan, which workspace or user). Nightly reconciliation pulls from the gateway APIs with a read-only key and from the product `payments` endpoints.
- Refunds are started from the Super Admin and **carried out by the product** (`POST /payments/:id/refund`). The product calls the gateway and then runs its own revoke logic. Pexlora's `revokePurchase` already exists. Quantalog needs a new `refunded` status and revoke logic: a full refund reverses whatever that purchase granted (a plan period is removed and the subscription recomputed, add-on credits are deducted down to zero, an app unlock is cleared). A partial refund changes only the ledger and grants nothing back or away.
- Amounts are stored in their original currency plus an INR equivalent, using the FX snapshot Quantalog already keeps.

---

## 9. Authentication and permission strategy

### 9.1 Admin authentication

- Separate domain `admin.daorbit.in` on Vercel (`bom1`), restricted to allowed IPs through the Vercel firewall, with no public sign-up, and admins are only created by invite from an existing admin with `admins:manage`.
- Email and password (bcrypt) **plus mandatory TOTP**, with passkeys (WebAuthn) as the preferred second factor. Google sign-in may be added, limited to listed emails, and still needs the second factor.
- DB-backed sessions (`AdminSession` with `jti`, the pattern Quantalog already uses): 30-minute idle timeout, 12-hour absolute limit, revocable, one list of active sessions per admin.
- **Step-up:** re-enter the second factor within the last 5 minutes before refunds, plan assignment, price publishing, role grants, user deletion and suspension.
- Bootstrap: `npm run admin:create -- --email ...` seeds the first Super Admin. There is no hard-coded owner email in code (Pexlora hard-codes one today).
- Login rate limit and lockout mirror Quantalog's `attempt-lock.service.ts`.

### 9.2 Permissions

Permission strings are `resource:action`, checked together with a product scope:

```
overview:read
products:read  products:configure  products:toggle
users:read  users:suspend  users:delete  users:roles  users:impersonate  users:link
plans:read  plans:edit  plans:publish  promotions:edit
subscriptions:read  subscriptions:assign  subscriptions:extend  subscriptions:cancel
payments:read  payments:refund  payments:export
admins:read  admins:manage
config:read  config:edit  flags:edit  maintenance:toggle
audit:read  audit:export
```

| Role | Permissions | Scope |
|---|---|---|
| Super Admin | everything | all products |
| Product Admin | users (no delete), products:configure, flags:edit, plans:read, subscriptions:read, payments:read, audit:read | the listed products |
| Support Admin | users:read, users:suspend, subscriptions:read, subscriptions:extend (capped), payments:read, audit:read (own actions) | the listed products |
| Finance Admin | payments:*, subscriptions:read, plans:read, overview:read, audit:read | all products |
| Custom | any subset | any scope |

- Checked in one place in the Super Admin (`authorize(permission, productKey)` in every server action and route handler), and **again by the product** through the `scopes` claim (defense in depth).
- Sensitive actions can need a second admin's approval (`Approval`): price publishing, refunds above a threshold, granting Super Admin, deleting users. You switch this on per action under Settings.
- Rules: you cannot grant a permission you don't hold, you cannot act on your own admin account's roles, and the last Super Admin cannot be removed.

### 9.3 Account status inside products (new work in both)

- Quantalog: add `User.status` (`active`, `suspended`, `deactivated`) plus `statusReason` and `statusChangedAt`. Check it in `requireAuth` (one more field in the lookup it already does), revoke all `Session` rows on suspend, and refuse login. Workspace tokens for DA Forms and Invoicing stop being minted, because minting requires auth.
- Pexlora: add the same fields. Check them in `getCurrentUser` (via `findSessionUser`), bump `sessionVersion` on suspend, and refuse sign-in and Google sign-in.

---

## 10. Module-wise implementation plan

Each module lists what it shows, where the data comes from and what is new.

### A. Overview dashboard

- KPIs: total people and accounts per product, new registrations, active users (7 and 30 days), paid subjects, MRR-equivalent and one-time revenue (INR), refunds, failed payments, product health, open alerts.
- Data: `MetricSnapshot` (daily, computed from `GET /metrics/summary` inside an existing cron tick), the ledger for revenue, `Product.lastHealth` for health. Today's numbers are fetched live and cached for 60s.
- New: metrics endpoints in each connector; Pexlora `lastActiveAt`.
- Why snapshots: the Quantalog user list already aggregates `Event` per page. Running that across all users on every page load would be heavy, and the product rules forbid heavy queries behind short intervals.

### B. Product management

- Registry list with status, connector version, capabilities, health and latency, catalogue version enforced vs published, and the last event received.
- Enable or disable a product and maintenance mode: `ProductConfig` published to the product. The product's backend middleware serves a maintenance response, and admin and health routes stay open. In Quantalog the flag must reach the client through a response it **already** loads (for example `/api/auth/me` or `GET /api/workspaces`), never through a new startup request.
- Product-specific panels by capability. Quantalog: status-page incidents, email broadcasts, DB storage, Workers AI usage, ops alerts, demo limit and referrals, all moved behind the connector from the existing admin routes.
- Integrations: show the Quantalog ↔ DA Forms and Invoicing links and the shared-secret status (configured or not, never the values).

### C. Centralized user management

- Federated search: query `Person` and `ProductAccount` first (fast, local). If there is no local match, call each product's `GET /users?q` in parallel with a timeout, and show results per product with the failed products marked.
- Profile: person header, linked product accounts, and for Quantalog the workspaces with role, plan, apps and usage (`adminUserOverview` + `accountBillingSummary`). Also subscriptions, ledger payments, sessions and activity (Quantalog `AuditLog` by `actorId`, Pexlora `lastActiveAt` and purchases) and the admin audit trail for this person.
- Actions: suspend, reactivate, deactivate, revoke sessions, reset 2FA or screen lock (Quantalog), change product role, custom limits (Pexlora), delete (typed confirmation plus step-up), and link or unlink accounts.
- Impersonation (Quantalog only, later phase): keep it behind `users:impersonate`, give it a reason field and a 15-minute lifetime, and fix the revocation gap first (section 13).

### D. Pricing and plan management

- Plans per product and ladder, a version editor (prices per currency and cycle, trial days, marketing features, limits validated against the product's schema and bounds), a diff against the live version, "who is affected" counts from `SubscriptionMirror`, and publish with step-up and optional approval.
- Promotions: percent and flat amount, per product and plan, scheduled start and end, usage caps. These replace Pexlora's `offers.ts` and extend Quantalog's `Coupon`.
- Grandfathering: an existing subscription keeps its `planVersion` until renewal, or always (a per-version choice). This generalises Quantalog's hard-coded `price-lock.ts`.
- Razorpay auto-renew: Razorpay plan ids cannot be changed, so publishing a new recurring price creates new Razorpay plans (`gatewayRefs`). Existing auto-renew subscriptions move only on purpose.
- Migration: (1) import Quantalog's code catalogue plus DB prices, add-ons, coupons and app prices, and Pexlora's `config/plans.ts` and `offers.ts`, as version 1; (2) products start reading the published release, with their code as fallback; (3) remove the hard-coded prices.

### E. Subscription management

- One table across products: status, plan, cycle, period end, auto-renew and renewal status, and the subject (workspace or user). Filters and saved views.
- Actions through the connector: assign a plan (Quantalog: a new `admin_grant` gateway built on the existing `coupon` zero-amount path, so the period, quota reset and receipt logic run as usual; Pexlora: a zero-amount `Purchase` with `grantPurchase`), extend the period, cancel auto-renew, and add credits or slots (generalising site-slot grants).
- Failed-payment queue: `renewalStatus` `pending` or `halted` (Quantalog), `failed` purchases, with links to the person and the ledger.
- Trials: products need a `trialing` status (Quantalog `Subscription.status`, handled in the `plan-expiry` cron) and a time-bound grant (Pexlora `plan.expiresAt` already supports this).

### F. Payments and revenue

- Ledger table with search by payment or order id, email or product, and filters by status, gateway and date. Revenue by product and by plan, daily, monthly and cumulative, net of refunds. Refunds list, failed payments, and links to receipts (Quantalog `invoice.ts` already renders PDFs; Pexlora sends emailed receipts).
- Refund flow: request, step-up and optional approval, then the product's `/payments/:id/refund`, then the gateway, then the product's revoke logic and event, then the ledger update.
- Export to CSV for `payments:export`, which is audited.
- DA Forms GMV is shown separately and labelled "Collected by customers, not DA Orbit revenue".

### G. Admin and role management

- Admins list, invite, disable, sessions and second factors. Roles with a permission matrix editor. Assignments with product scope and an optional expiry for temporary access. An approvals inbox.
- The admin activity log is a filtered view of `AuditEvent`.

### H. System configuration

- Global settings (`GlobalSetting`), product settings (`ProductConfig.settings`, validated by a per-product zod schema shipped in the connector package), feature flags (`FeatureFlag` with per-product targeting), maintenance mode, announcements, email and notification settings (sender identities and status, routing Super Admin alerts to Telegram through Quantalog's ops-alert channel), and API configuration (connector URLs and key rotation, `kid`s).
- Secrets are never stored in or shown by the Super Admin. It shows only whether each is configured.

### I. Audit logs and security

- `AuditEvent` for every Super Admin action, including denied ones. It records before and after for config, pricing and roles, the reason, the approval and the request id. Hash chain, a viewer with filters, and export.
- Products also log the action on their side (Quantalog `recordAudit` with new `admin.*` and `billing.*` actions and `source: "platform"`; Pexlora a new small `AdminAudit` model), so each product keeps its own trail.
- Security alerts: a new admin, a role grant, a price publish, a refund, a login from a new device, and repeated denials go to Telegram and email.

---

## 11. Recommended Next.js folder structure

Next.js 16 App Router, TypeScript strict, and Mantine 9 for the whole UI (the same library as Quantalog's dashboard): `AppShell` for the layout, `@mantine/spotlight` for ⌘K, `@mantine/notifications` for toasts, one theme in `src/theme/theme.ts`, and CSS modules where Mantine props aren't enough. Server components use Mantine's flat exports (`TableTr`, `GridCol`, `InputWrapper`), never dot notation, and links rendered from server components go through the client wrappers in `components/ui/ButtonLink.tsx`. Server components fetch data and server actions run mutations. Table state (filters, sort, cursor) lives in the URL.

```
da-super-admin/
  docs/                       this plan, connector OpenAPI spec, runbooks
  scripts/                    admin:create, key generation, catalogue import
  src/
    app/
      (auth)/signin/  (auth)/verify/  (auth)/invite/[token]/
      (console)/
        layout.tsx            shell: sidebar, product switcher, ⌘K search, top bar
        page.tsx              overview
        products/  products/[key]/
        users/  users/[personId]/
        plans/  plans/[productKey]/[planKey]/
        subscriptions/
        payments/  payments/[id]/
        admins/  roles/  approvals/
        settings/  flags/
        audit/
      api/
        ingest/events/route.ts
        distribution/[product]/catalog/route.ts
        distribution/[product]/config/route.ts
        webhooks/razorpay/route.ts   webhooks/cashfree/route.ts
        cron/[job]/route.ts
    features/
      overview/  products/  users/  plans/  subscriptions/
      payments/  admins/  settings/  audit/
        each: components/, hooks/, server/queries.ts, server/actions.ts, schemas.ts
    server/
      auth/                   sessions, TOTP, passkeys, step-up
      rbac/                   permissions, authorize()
      audit/                  record(), hash chain
      connectors/
        client.ts             signed fetch, timeout, breaker, idempotency
        pexlora.ts  quantalog.ts  da-forms.ts  invoicing.ts
      catalog/                versions, releases, publish
      ledger/                 webhook parsing, classification, reconcile
      events/                 ingest handlers
      jobs/                   snapshots, reconcile, command retries
      db/                     connection, models/*
    components/
      ui/                     Button, Input, Select, Dialog, ConfirmDialog, Table, Badge,
                              Tabs, Card, Stat, EmptyState, Skeleton, Toast
      layout/                 Sidebar, ProductSwitcher, CommandMenu, PageHeader
      charts/                 LineChart, BarChart, Sparkline, wrappers around Recharts
      data-table/             DataTable, FilterBar, ColumnToggle, Pagination
    config/                   navigation, permissions, products, limits schemas
    lib/                      formatting (money, dates), zod helpers, utils
    styles/                   globals.css, tokens.css
  packages/ (or da-npm-packages)  @da-orbit/platform-connector
```

UI direction: a neutral console identity of its own (not Pexlora's lime or Quantalog's blue), dense but calm tables, hairline borders, no gradients, keyboard-first (⌘K for people, workspaces, payments and settings), and destructive actions behind a typed confirmation dialog that shows exactly what will change. This follows the house rules already used across your apps.

---

## 12. Implementation phases

| Phase | Goal | Work | Depends on | Priority |
|---|---|---|---|---|
| 0. Foundations | A secure, empty console | Repo scaffold, design system and shell, admin auth with TOTP and step-up, RBAC, `AuditEvent`, product registry, ES256 keys, `@da-orbit/platform-connector` (verify middleware, outbox, types), OpenAPI v1 | Decisions in section 14 | P0 |
| 1. See everything (read only) | One place to look | Connectors (read) in Quantalog and Pexlora: users, subscriptions, payments, metrics, health. Health and metrics in DA Forms and Invoicing. Overview, users with person linking, subscriptions, payments views. Super Admin Razorpay and Cashfree webhooks and ledger. Quantalog adds `notes.app`. Pexlora adds `lastActiveAt`. Daily snapshots in an existing cron tick. | 0 | P0 |
| 2. Safe actions | Do support work without product dashboards | Suspend, reactivate and deactivate (product changes in section 9.3), revoke sessions, role changes, Pexlora limits, 2FA and screen-lock reset, site slots and credits, manual plan assignment (`admin_grant`), extend periods, cancel auto-renew, refunds (Quantalog refund support is new), command retries, product-side audit | 1 | P0 |
| 3. Central pricing | Change prices without deploys | Catalogue import, plan versions, promotions, trials, publish and ack, products read releases with fallback, price history, mismatch detection, Razorpay plan handling | 1 (and 2 for trials) | P1 |
| 4. Configuration and product tools | Run the products from here | Feature flags, maintenance mode, announcements, settings, and moving Quantalog's admin tools (status page, email broadcasts, DB stats, ops alerts, demo, referrals) behind the connector | 1 | P1 |
| 5. Hardening and retirement | One admin, not three | Approvals, security alerts, reconciliation reports, exports, removing Quantalog's `features/admin` and Pexlora's `/dashboard/admin` section by section once each has parity, load and permission tests | 2–4 | P2 |
| 6. DA Orbit ID | One login across products | An OIDC provider built on `Person`, "Sign in with DA Orbit" in Quantalog and Pexlora next to their current logins, account linking on first use, then optional migration | 1 (person linking), 5 | P3 |

Order inside phase 1: Quantalog first (most users and revenue, and it holds DA Forms and Invoicing accounts), then Pexlora, then DA Forms and Invoicing metrics.

Product-side changes, all small and additive:

| Repo | Changes |
|---|---|
| real-ana-be | `/api/platform/v1` router (reusing existing services), JWT verify, jti store, `PlatformOutbox`, `User.status`, refund support and `refunded` status, `admin_grant` gateway, `notes.app`, new audit actions, catalogue client (phase 3) |
| pexlora | `/api/platform/v1/*` handlers, the same verify and outbox, `User.status`, `lastActiveAt`, `AdminAudit`, catalogue client replacing `PLANS` and `offers.ts` (phase 3) |
| da-forms | `/api/internal/platform/{health,metrics}` (read only) |
| invoice-generator | `/api/internal/platform/{health,metrics}` (read only) |

Each of these is a cross-repo contract change, so update the connector package and the OpenAPI spec in the same change, following the existing RELATED-REPOS rules.

---

## 13. Security risks and architectural challenges

### Found in the current code (fix whether or not the Super Admin ships)

1. **Internal bearer secrets are compared with `!==`** in Quantalog's `forms-internal.ts` and `invoices-internal-auth.ts`. Use `timingSafeEqual`, as Pexlora's Razorpay code does.
2. **Quantalog impersonation tokens have no `jti`** (`signImpersonationToken`). They don't appear in the `Session` list and can't be revoked during their one hour.
3. **Admin actions without an audit trail.** In Quantalog, user deletion, 2FA disable, screen-lock reset, audience change, site-slot grants, price, add-on and coupon edits are only written to `console.log`. In Pexlora, no admin action is audited.
4. **No price history.** `PUT /api/admin/billing/plans/:slug` overwrites prices in place.
5. **Quantalog orders have no `notes.app` tag** on a Razorpay account shared with Pexlora. Classification depends on which product happens to recognise the order id.
6. **Pexlora's owner is a hard-coded email** in `config/roles.ts`. That works for one product but not as a platform pattern.

### Risks the Super Admin introduces

| Risk | Mitigation |
|---|---|
| The Super Admin becomes the most valuable target: one breach reaches every product | Separate domain, no sign-up, mandatory second factor, short sessions, step-up, per-call scoped 60-second tokens, asymmetric keys with rotation, Vercel firewall or IP allowlist for the console, alerts on sensitive actions |
| Super Admin outage breaks products | Products never depend on it at request time: catalogue and config are cached with last-known-good and code fallbacks, and events are queued in product outboxes |
| Product outage breaks the console | Timeouts, circuit breakers, per-section error boundaries, snapshot fallback with "as of" times |
| Mirrors drift from the truth | Products stay authoritative, events are idempotent, nightly reconciliation runs, and stale data is labelled |
| Editable quotas create provider costs (Orbit AI, Workers AI neurons, Cloudinary) | Limit schemas with hard upper bounds in product code, approval for raising cost-bearing limits, a preview of the cost impact |
| Changing recurring prices on Razorpay | Razorpay plan ids are immutable: create new plans and migrate on purpose. Never re-price active auto-renew subscriptions silently. |
| Mixing currencies and customer GMV with revenue | Store the original currency and the INR equivalent with the FX rate used. Keep DA Forms GMV out of revenue. |
| Personal data spreading | Mirror only identifiers, email, name and status. Never card or bank data. Exports are permissioned and audited. Deleting a person in a product removes the mirror. |
| Constraints of the live product (Quantalog) | Connector endpoints are server to server only. No new client startup requests or polling. Heavy metrics are computed in cron ticks and cached. |
| Vercel serverless state | No in-memory state relied on across instances: jti, idempotency and circuit state live in Mongo (TTL) or are allowed to be per instance (breakers) |
| Scheduling | The Cloudflare account is at its trigger limit: run snapshots, reconciliation and retries inside existing worker ticks, or use Vercel Cron on the Super Admin project if your plan allows the frequency |
| Account linking mistakes | Auto-link only on verified emails on both sides. Manual merge and unlink are audited and reversible. |

---

## 14. Decisions (confirmed 2026-11-27)

1. **Plan limits are managed from the Super Admin.** Versioned limits, editable within upper bounds kept in each product's code, with approval for raising cost-bearing limits (Orbit AI, Workers AI, storage). Products keep enforcing.
2. **Hosting:** `admin.daorbit.in` on Vercel in `bom1`, restricted by IP through the Vercel firewall.
3. **Existing admin screens stay for now.** Quantalog's admin and Pexlora's `/dashboard/admin` keep working. Each section is removed only after the Super Admin has the same feature (phase 5).
4. **Refunds in Quantalog:** a full refund reverses whatever the purchase granted (plan period, add-on credits or app unlock). A partial refund changes only the ledger (section 8.5).
5. **A single DA Orbit login comes later** (phase 6). Product logins stay as they are until then, and `Person` linking from phase 1 prepares for it.
