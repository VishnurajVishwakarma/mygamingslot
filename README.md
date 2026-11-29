# mygamingslot

mygamingslot is a frontend-only gaming arena discovery and management experience organized as a pnpm monorepo. It uses Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Lucide, Motion, TanStack Table, Recharts, React Hook Form, Zod and Zustand.

## Shared design direction

The customer experience and mygamingslot Studio use one browser-native design language: deep petrol and midnight ocean surfaces, burnished copper actions, warm sand details and porcelain light mode. The supplied mygamingslot logo mark is shared across both apps and used in each app's SVG and ICO icons. Space Grotesk leads headings and Geist supports reading and operational data. Arena imagery and a live station floor keep the gaming identity visible while controls remain calm and readable.

Dark and light appearance are available in both workspaces. Page and selection transitions use short spring motion and honor `prefers-reduced-motion`. Desktop arena and station cards have restrained pointer lighting; touch layouts keep native scrolling and tap controls. Optional signature audio, supported vibration and gamepad focus navigation are off by default and configurable from the customer profile or Studio appearance settings. These are browser enhancements only; the site does not depend on a native app, 3D scene, audio, haptics or a connected controller.

## Routes

The customer-facing app remains available at `/`, `/explore`, `/bookings`, `/wallet`, `/profile` and `/login`. A browser-only signature confirmation preview is available at `/dev/experience/booking-confirmation` in development; it returns 404 in production.

mygamingslot Studio is an independent Next.js workspace. It serves `/studio` and its modules; the customer app forwards `/studio` requests to it during local development and through `NEXUS_STUDIO_ORIGIN` in deployment:

| Route | Module |
| --- | --- |
| `/studio` | Business overview |
| `/studio/command` | Live command centre |
| `/studio/stations` | Gaming station management |
| `/studio/sessions` | Session management |
| `/studio/bookings` | Calendar and reservations |
| `/studio/pos` | POS and billing |
| `/studio/cash` | Cash register and manual UPI |
| `/studio/customers` | Customer management |
| `/studio/memberships` | Membership management |
| `/studio/finance` | Finance and reconciliation |
| `/studio/analytics` | Advanced analytics |
| `/studio/staff` | Staff and role management |
| `/studio/outlets` | Multi-outlet management |
| `/studio/marketplace` | Paid module marketplace |
| `/studio/subscription` | SaaS subscription |
| `/studio/audit` | Audit log preview |
| `/studio/settings` | Organization and outlet settings |

## Monorepo structure

- `apps/customer/` is the public discovery and booking Next.js app. It owns customer routes, customer data and customer-specific components.
- `apps/studio/` is a separate operations Next.js app on port `3001`. Its workspace keeps the `/studio` route prefix, Studio shell, module screens and mock operations data together.
- `packages/ui/` contains the customized shadcn/ui primitives shared by both apps. New shadcn components belong in this package.
- `packages/design-tokens/` owns the shared petrol, copper and porcelain design tokens, global typography and browser-native interaction styles.
- `packages/experience/` contains optional browser interaction preferences and progressive enhancement helpers used by both apps.
- `apps/studio/components/studio/modules/` contains overview, command centre, operations, payments, people, insights and platform administration screens.
- `apps/studio/components/studio/studio-ui.tsx` contains Studio tables, metrics, dialogs and operational controls; the charts stay app-specific.
- `apps/studio/lib/studio-data.ts` defines typed mock records, module metadata and money helpers. All monetary values are integer paise (minor units).
- `apps/studio/lib/studio-store.ts` holds the Studio client-side Zustand demo state and simulated operations.

The root `package.json` runs both apps and their checks. Workspace packages are linked through `pnpm-workspace.yaml`, and Next.js transpiles the shared source packages in each app.

## Demo interactions

The customer UI includes arena discovery, saved venues, date and time selection, solo or up to four-station squad booking, simulated wallet checkout, top-ups, rewards and profile preferences. Booking confirmation includes the brand mark morph, optional Web Audio signature and vibration, reduced-motion support, a booking pass and retry states. The confirmation currently follows the browser-only mock booking result; production should wait for a verified server response and payment status before showing success. The Studio UI includes role previews, organization and outlet switching, live station controls (start, pause, resume, extend and end), station creation, walk-in booking, booking status changes, POS cart and invoice preview, cash/manual UPI/simulated online/split tender, register opening and closeout, customer and staff editing, memberships, paid module configuration, analytics filters, theme selection and account preferences. Search, notifications and confirmation dialogs are available in the workspace shell.

The role selector only previews navigation. It is not authentication or authorization. State is held in memory and resets when the page reloads. Manual UPI is recorded as staff-verified mock input. Online and split payments are simulations; no funds move and no real invoice is issued. Marketplace amounts and subscription data are sample values. No free tier or free trial is offered in the mock subscription model.

## Run locally

```bash
pnpm install
pnpm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000) for the customer app. Studio runs independently at [http://127.0.0.1:3001/studio](http://127.0.0.1:3001/studio); the customer app also forwards `/studio` to that workspace. In local development, Studio's static assets are served from its own app origin so both standalone and proxied routes load the same shared styles.

For separate app development, use `pnpm run dev:customer` or `pnpm run dev:studio`. The customer `/studio` forward requires the Studio app to be running. In deployment, set `NEXUS_STUDIO_ORIGIN` to the Studio app origin and `NEXT_PUBLIC_CUSTOMER_ORIGIN` to the public customer app origin before building both apps.

## Backend integration requirements

This implementation deliberately does not include a database, API, authentication provider, payment gateway or production financial records. A production release would need authenticated tenant membership and server-side role authorization; persistent organization, outlet, station, booking, customer and staff records; concurrency-safe station and booking operations; auditable payment and reconciliation services; a PCI-compliant payment provider; validated server-side pricing and tax rules; and privacy, retention and operational monitoring policies. Never treat browser state or client role checks as security controls.

## Checks

Run `pnpm run lint`, `pnpm run typecheck` and `pnpm run build` from the workspace root for both apps.
