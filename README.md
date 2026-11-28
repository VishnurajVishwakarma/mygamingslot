# NEXUS

NEXUS is a frontend-only gaming arena discovery and management experience built with Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Lucide, Motion, TanStack Table, Recharts, React Hook Form, Zod and Zustand.

## Shared design direction

The customer experience and NEXUS Studio use one browser-native design language: deep petrol and midnight ocean surfaces, burnished copper actions, warm sand details and porcelain light mode. Space Grotesk leads headings and Geist supports reading and operational data. Arena imagery and a live station floor keep the gaming identity visible while controls remain calm and readable.

Dark and light appearance are available in both workspaces. Page and selection transitions use short spring motion and honor `prefers-reduced-motion`. Desktop arena and station cards have restrained pointer lighting; touch layouts keep native scrolling and tap controls. Optional signature audio, supported vibration and gamepad focus navigation are off by default and configurable from the customer profile or Studio appearance settings. These are browser enhancements only; the site does not depend on a native app, 3D scene, audio, haptics or a connected controller.

## Routes

The customer-facing app remains available at `/`, `/explore`, `/bookings`, `/wallet`, `/profile` and `/login`.

NEXUS Studio is a separate operations workspace under `/studio`:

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

## Structure

- `app/studio/layout.tsx` and `components/studio/studio-shell.tsx` provide the Studio shell, responsive navigation and workspace selectors.
- `components/studio/modules/` contains feature screens for overview, command centre, operations, payments, people, insights and platform administration.
- `components/studio/studio-ui.tsx` contains shared data tables, metrics, charts, dialogs and form controls.
- `lib/studio-data.ts` defines typed mock records, module metadata and money helpers. All monetary values are integer paise (minor units).
- `lib/studio-store.ts` holds the client-side Zustand demo state and simulated operations.
- `app/globals.css` holds the shared petrol, copper and porcelain design tokens, customer themes, reduced-motion rules and desktop pointer-light effect.
- `app/studio/studio.css` holds Studio-specific layout and responsive rules while using the shared brand colors for its dark and light themes.
- `components/experience/` and `lib/experience-*` provide optional browser interaction preferences and progressive enhancement helpers.

## Demo interactions

The customer UI includes arena discovery, saved venues, date and time selection, solo or up to four-station squad booking, simulated wallet checkout, top-ups, rewards and profile preferences. The Studio UI includes role previews, organization and outlet switching, live station controls (start, pause, resume, extend and end), station creation, walk-in booking, booking status changes, POS cart and invoice preview, cash/manual UPI/simulated online/split tender, register opening and closeout, customer and staff editing, memberships, paid module configuration, analytics filters, theme selection and account preferences. Search, notifications and confirmation dialogs are available in the workspace shell.

The role selector only previews navigation. It is not authentication or authorization. State is held in memory and resets when the page reloads. Manual UPI is recorded as staff-verified mock input. Online and split payments are simulations; no funds move and no real invoice is issued. Marketplace amounts and subscription data are sample values. No free tier or free trial is offered in the mock subscription model.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and visit `/studio`.

## Backend integration requirements

This implementation deliberately does not include a database, API, authentication provider, payment gateway or production financial records. A production release would need authenticated tenant membership and server-side role authorization; persistent organization, outlet, station, booking, customer and staff records; concurrency-safe station and booking operations; auditable payment and reconciliation services; a PCI-compliant payment provider; validated server-side pricing and tax rules; and privacy, retention and operational monitoring policies. Never treat browser state or client role checks as security controls.

## Checks

The project uses `npm run lint`, `npx tsc --noEmit` and `npm run build` for static checks and production compilation.
