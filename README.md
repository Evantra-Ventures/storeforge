# storeforge
Build, launch, and manage online stores faster


Next.js
TypeScript
Tailwind
shadcn/ui
Supabase
Resend
Paystack
PostHog

🚀 StoreForge


StoreForge is a multi-tenant SaaS eCommerce platform that allows users to create, manage, and deploy fully isolated online stores from a single scalable codebase.

Each store runs independently while sharing the same infrastructure, powered by Supabase and Row Level Security (RLS).

📌 Key Features
🏪 Multi-tenant store system
🔐 Secure authentication (Supabase Auth)
🧠 Automatic user profile creation
🏗 Tenant onboarding system
📦 Product & category management
🛒 Order system architecture
🔒 Row Level Security (RLS) isolation
🌐 Dynamic storefront routing (/store/[slug])
⚡ Scalable SaaS-ready backend
🧠 System Architecture
auth.users
    ↓
profiles (user identity + role + tenant link)
    ↓
tenants (store information)
    ↓
products / orders / categories
    ↓
storefront (slug-based routing)
🏗 Multi-Tenant Flow
User Signup
    ↓
Auto Profile Creation (customer role)
    ↓
Onboarding (Create Store)
    ↓
Tenant Created
    ↓
User upgraded to store_owner
    ↓
Full store access enabled
🔐 Security Model
Row Level Security enabled across all tables
Tenant-based data isolation
Users can only access their own store data
Secure RPC functions for sensitive operations
No cross-store data leakage possible
📂 Database Schema Overview
Core Tables
profiles
tenants
products
categories
orders
order_items
product_images
addresses
payments
⚙️ Tech Stack
Frontend: Next.js (App Router)
Backend: Supabase
Database: PostgreSQL
Identity provider: Evantra Identity (OAuth 2.0 Authorization Code + PKCE)
Data authorization: Supabase RLS with short-lived server-signed user JWTs
CLI: Supabase CLI
Deployment: Vercel (planned)
🚀 Setup Instructions
1. Clone Repository
git clone https://github.com/your-org/storeforge.git
cd storeforge
2. Install Dependencies
npm install
3. Setup Supabase

Install Supabase CLI:

supabase --version

Link project:

supabase link --project-ref YOUR_PROJECT_REF
4. Run Migrations
supabase db push
5. Environment Variables

Copy `.env.example` to `.env.local` and fill in the Supabase and Evantra values.
Generate a unique `EVANTRA_SESSION_SECRET` for each environment. Keep the
Evantra client secret and session secret server-side; do not prefix them with
`NEXT_PUBLIC_`.

Register StoreForge as a confidential web client with Evantra Identity. Enable
Authorization Code with PKCE (`S256`) and the `openid profile email` scopes.
Register these exact callback URLs:

```text
http://localhost:3000/api/auth/evantra/callback
https://YOUR_PRODUCTION_HOST/api/auth/evantra/callback
```

The production `NEXT_PUBLIC_SITE_URL` must use HTTPS. The callback exchanges
the authorization code server-side, links the verified Evantra subject to a
StoreForge profile, and stores the access token in an encrypted, HTTP-only
cookie. StoreForge mints short-lived Supabase user JWTs from that session so
existing `auth.uid()` RLS checks use the linked StoreForge profile ID.

The StoreForge data API uses the `storeforge` Postgres schema. Apply the schema
migration with `supabase db push`, then add `storeforge` to the production
Supabase project's exposed API schemas. Keep both server-only Supabase secrets
out of browser bundles. Preserve and review existing RLS policies when moving
the tables; schema exposure alone is not authorization.

### Supabase database authorization (`/api/auth/evantra/db-token`)

The browser and server mint short-lived Supabase user JWTs so RLS sees the
StoreForge profile id. The signing key must be one Supabase accepts:

- **ES256 (recommended, required for new Supabase projects):** run
  `node scripts/generate-supabase-jwt-key.cjs`, add the printed **public** JWK
  in Supabase → Project Settings → JWT Keys, and set the **private** JWK as
  `SUPABASE_JWT_PRIVATE_JWK` (local `.env.local` and Vercel production).
- **HS256 (legacy projects only):** set `SUPABASE_JWT_SECRET` to the project's
  actual legacy JWT secret (Project Settings → API → JWT Settings). It must
  match the project; a random string will make PostgREST reject every token.

If neither is configured, `/api/auth/evantra/db-token` returns **503
`database_auth_unavailable`** and the server log records which key is missing.

Local environment variables:

See `.env.example` for the required variable names. The example file contains
placeholders only; `.env*` is git-ignored, so real credentials never enter the
repository.

🏛️ Legal, Support & Trust Pages

Public pages reachable from the site footer on every page
(`components/layout/SiteFooter.tsx`):

| Route | Purpose |
| --- | --- |
| `/faq` | Frequently asked questions for customers and merchants |
| `/feedback` | Customer feedback form (posts to `/api/feedback`) |
| `/terms` | Terms of Use |
| `/privacy` | Privacy Policy |
| `/delivery-and-refunds` | Delivery timelines, returns, and refunds |

Shared values (support emails, business address, delivery windows, policy
versions) live in `lib/legal/company.ts`. Update `termsVersion` /
`policyVersion` when the wording changes. Feedback submissions are emailed to
`supportEmail` through Resend using the same `RESEND_*` variables as the other
email routes.
6. Run Development Server
npm run dev

> The workspace now includes the Next.js App Router scaffold, a root layout, global styles, and a working `/store/[slug]` storefront route.

🏪 Storefront Routing

Each store is accessed via:

/store/[slug]

Example:

/store/tech-world
/store/fashion-hub

Each route dynamically loads:

- tenant info
- products
- storefront branding
🧠 Core Features Implemented
Authentication System
Auto profile creation on signup
Role-based system:
super_admin
store_owner
customer
Tenant System
Each store is a tenant
Created via secure RPC function
Linked to user profile
Onboarding Flow
Signup → Profile → Create Store → Store Owner Access
RLS Security
Every table protected
Tenant isolation enforced at database level
Secure function-based access control
🧭 Roadmap
Phase 1 (Completed)
 Database schema
 Auth system
 RLS policies
 Tenant onboarding
 Storefront routing
Phase 2 (In Progress)
 Admin dashboard
 Product CRUD UI
 Image upload system
 Order management
Phase 3
 Payments (Stripe / Paystack)
 Analytics dashboard
 Themes system
 Multi-store per user
🏗 Future Vision

StoreForge aims to become a plug-and-play SaaS engine where anyone can:

Launch an online store in minutes
Fully customize branding
Scale without backend complexity
Operate multiple stores under one account
🔒 Security Principles
All data is tenant-scoped
No shared cross-store access
Authentication enforced via Supabase
Server-side validation for all critical actions
📊 Status
MVP Foundation: COMPLETE
Backend: COMPLETE
Security Layer: COMPLETE
Frontend: IN PROGRESS
Project Setup: CONFIGURED
Production Readiness: 75%

The repository now includes:
- Next.js App Router scaffolding
- TypeScript and Node type support
- Supabase client connection for server-side storefront rendering
- A functioning `/store/[slug]` storefront page

🤝 Contributing

This project is currently under active development and maintained privately.

📄 License

Private — Evantra Commerce Internal Project
