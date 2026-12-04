<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## Studio platform: demo scope and product decisions

Everything in this section is DEMO SCOPE: a convincing front-end demo (mock data is fine) for pitching cafe/studio owners, not a production backend.

### Hard UI rules (non-negotiable)

- Every Studio screen, dashboard widget, form, table and chart must be built with shadcn/ui components. No other component library. (The owner calls this 'ChatCN'; it means shadcn/ui.)
- The Studio UI must be fully mobile-compatible: responsive layouts, touch-friendly controls, and readable on small screens for every screen, dashboard, form, table and chart.
- The existing Next.js note above applies: check the bundled Next docs before writing code.

### Core Studio features

- WhatsApp automations: booking confirmations, reminders, no-show follow-up, win-back and off-peak offers, review request.
- Custom pricing per station and time slot: peak/off-peak, weekday/weekend, console/PC type, happy hours, packages, per-controller PS5 pricing, rounding/minimum-session/billing-step rules, student and morning rates.
- Dynamic and intelligent pricing:
  - demand-based variable pricing per venue and per station type (PC, PS5, console)
  - automatic peak/off-peak adjustment
  - AI pricing suggestions the owner accepts or overrides with one tap
- Walk-in management: three-tap counter, live station status, timers, extensions, walk-in vs online conflict handling.
- Online booking management: slot grid, holds, deposits, cancellations, no-shows.
- Food court/menu management if the cafe has one: menu items, snacks added to the session bill, basic stock.
- Revenue-growth tools: memberships and prepaid packs, non-withdrawable loyalty coins to fill off-peak hours, khata (customer credit) and split bills, day-close drawer, CRM segments, analytics (utilisation, revenue per station, peak heatmap), staff roles.

### Owner gaps that survived specialist review

- PC locking tied to a bill: a mock in the demo, with a real lock through a partner cafe-client later.
- Cash-leak flags by staff member: voids/discounts log, manual time edits, drawer variance.
- Remote WhatsApp alerts for the owner when off the floor: idle peak station, big discount, drawer mismatch, no-show.
- True profit per station after electricity and AC: later phase, since PC power is only about ₹2-5/hour and rent and staff dominate.
- Idle-hour analytics with one-tap WhatsApp offers.
- Staff shifts and attendance with PIN check-in. Payroll later.
- Party, birthday and corporate packages with a deposit and an enquiry form.
- Referral rewards in coins.
- Tournament brackets with entry fees via Zoho UPI on mygamingslot.com. Cafes pay prizes outside the platform, which only records them.
- Also: settlement/payout statement, one-click data export, WhatsApp consent ledger with a send-cost preview, month-one proof report, a screen showing staff what the owner can see, GST invoice plus daily accounting export.

### Specialist trims

- Out of v1 (later): hardware inventory, Instagram prompts, competitor pricing, multi-branch.
- Cut entirely: staff selfie check-in, gift cards (break the no-cash-out coin rule), streaks and tiers (push minors to play more), and hiding low scores from the Google review ask (breaks Google policy). Every customer gets the same review link, with no rewards for reviews.

### Demo priorities (in order)

1. Filling empty hours
2. The fast counter
3. Cash control
4. WhatsApp alerts
5. Party enquiries
6. GST export
7. A clear payout statement

### Multi-tenant architecture

Keep the product consistent with three interfaces: customer storefronts (`apps/customer`), the Studio dashboard (`apps/studio`), and platform admin. There is no admin app in the repo yet — platform admin is planned.

- WhatsApp automations configured per cafe tenant.
- Every cafe gets a free branded subdomain `<slug>.mygamingslot.com` with an editable website template, plus custom external domain management.
- Tenant-scoped API keys for external websites and third-party integrations.
- Booking-website provisioning: all bookings and Zoho UPI payments route through the Book My Game platform (mygamingslot.com), including from custom domains.

### Commercial model

- Baseline: pay per completed booking, no monthly fee, customer convenience fee of ₹5 or less.
- Optional refundable deposit of ₹5,000-15,000 based on cafe size, refunded 100% on exit, in return for lower per-booking fees. Each cafe's deposit-linked per-booking charge is set per cafe in the admin panel.
- Payout frequency (weekly or monthly) is decided cafe by cafe and set only in the admin panel. It is not a fixed platform rule.
- These admin settings (payout frequency, deposit-linked pricing) are part of the demo scope shown in Studio.
