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

Owner-facing names in this section are the names Studio shows. Keep every feature listed below. Renames, groups, and the new payments subsection do not drop a feature.

### Hard UI rules (non-negotiable)

- Every Studio screen, dashboard widget, form, table and chart must be built with shadcn/ui components. No other component library. (The owner calls this 'ChatCN'; it means shadcn/ui.)
- The Studio UI must be fully mobile-compatible: responsive layouts, touch-friendly controls, and readable on small screens for every screen, dashboard, form, table and chart. Phone navigation shows a text label on every item: a hamburger menu with labelled items, or a labelled bottom nav (for example Home, Live, Bookings, POS, Cash). Tables on small screens keep each row's actions reachable, by wrapping, a row menu, or an obvious horizontal scroll. On Sessions, Current value and the actions Pause, add 30 minutes, and settle stay reachable on a phone.
- The existing Next.js note above applies: check the bundled Next docs before writing code.
- Every nav label, heading, button, and column uses verb-style or owner language a cafe owner already uses. The glossary in this section is the source of truth. A rename changes the words only.
- The browser tab title matches the current page, and it changes when the page changes. `/studio/finance` opens as My statement, not as a title left over from Today.
- Studio navigation uses eight groups, in this order: Today, Counter, Bookings & events, Customers, Grow, My money, Team & security, Setup. Setup is last. Map all 21 existing pages into those groups, as listed under Studio navigation. Keep every page.
- The screens walk one chain, in this order: booking, then Check in on Live floor, then the session, then the bill (session time plus food), then the payment, then the line on My statement. Check in on a booking opens that station on Live floor. End & settle and the food counter write the same session bill. Each collected payment (cash, UPI, or khata) appears as a line on My statement.

#### Wording glossary

Use the right-hand wording in nav labels, headings, buttons, and columns.

| Current wording | Say this instead |
| --- | --- |
| Sessions & tabs | Sessions |
| Food court & khata | Food, drinks & running tabs |
| Pay-as-you-turn-on | Add-ons |
| Commercials & Admin | Your charges |
| Admin Console (Planned) | Set by Book My Game — shown here for your café |
| Payouts & GST export | My statement |
| Profit & idle hours | Idle hours & profit proof |
| Workspace rules | Café settings |
| UTR | UPI reference number |
| KOT | Kitchen ticket |
| SAC 9996 | GST service code (SAC 9996) |
| Section 52 TCS / 194-O | Tax deducted on online payouts (194-O / TCS) |
| Zoho OneEscrow | Payout to your bank (vendor name in a detail line) |
| Keep 99.06% online | You keep ₹99,060 of every ₹1,00,000 booked online |
| Tender / Tender mix | Collect payment / payment method |

Also use these page names: Today (for Business overview), Live floor (for Live floor & lock), Bookings (for Bookings & slots), Pricing (for Dynamic & AI pricing), WhatsApp alerts (for WhatsApp & alerts), Day close & cash drawer (for Cash control & leaks), Staff & PINs (for Staff PIN & visibility), Activity log (for Audit logs), Website & domain (for Websites, domains & API), Stations (for Gaming stations), Outlets (for Outlets & floor). "Admin app: Planned" uses the same replacement as "Admin Console (Planned)".

### Studio navigation

Sidebar groups are Today, Counter, Bookings & events, Customers, Grow, My money, Team & security, and Setup, in that order. These replace the older groups Workspace, Operations, Growth & Pricing, Control & Money, and Multi-Tenant & Admin. All 21 pages stay.

- **Today** — Today (`/studio`); Live floor (`/studio/command`).
- **Counter**, next to Live floor — Sessions (`/studio/sessions`); Food, drinks & running tabs (`/studio/pos`).
- **Bookings & events** — Bookings (`/studio/bookings`); Parties & tournaments (`/studio/packages`).
- **Customers** — Players & coins (`/studio/customers`); Passes & prepaid (`/studio/memberships`).
- **Grow** — Pricing (`/studio/pricing`); WhatsApp alerts (`/studio/whatsapp`); Idle hours & profit proof (`/studio/analytics`).
- **My money** — My statement (`/studio/finance`); Day close & cash drawer (`/studio/cash`).
- **Team & security** — Staff & PINs (`/studio/staff`); Activity log (`/studio/audit`); plus a shortcut named Staff leak flags that opens the cash-leak flags on Day close & cash drawer.
- **Setup**, last — Café settings (`/studio/settings`); Stations (`/studio/stations`); Outlets (`/studio/outlets`); Website & domain (`/studio/tenancy`); Add-ons (`/studio/marketplace`); Your charges (`/studio/subscription`).

### Today

`/studio` is the first screen, and it is the working day. Lead with stations in use, today's reservations, and cash-leak flags. Today's revenue and occupancy may sit on this screen when the window is labelled today (the demo's net revenue today is ₹29,140.00; occupancy and stations in use must match the 15-station floor).

Put the pitch introduction (the interactive pitch-workspace copy) and the seven demo-priority cards behind a Demo script link. Those seven items are the pitch-visit order in Demo priorities. They are not the opening layout of Today.

On Today, include two jump actions: View statement, and Export GST. Both open My statement (`/studio/finance`). Export GST opens the GST export on that account. Do not send the owner to a second page that is not My money.

### Counter

Live floor is the working board: station status, start, lock, and settle. Lock is one action on that board (PC locking tied to a bill), not the page name. Sessions is the session register. Stations, under Setup, is inventory and rates. The demo floor has 15 stations. Live floor, Sessions, and Stations may list those same stations. Live floor is the board the owner works. Sessions is the register. Stations is the inventory. Do not present them as three separate floors.

Counter buttons use these labels: Collect payment, Check in, Start play, Add food, End & settle, and Close shift. Collect payment is the payment action (payment method is the breakdown). End & settle on Live floor and the food counter write the same session bill. Food added at the counter is on the bill End & settle closes.

Food, drinks & running tabs keeps the menu, snacks on the session bill, basic stock, and split bills. The subtitle is khata: regulars who pay later. A kitchen ticket is labelled Kitchen ticket. The demo's running tabs include Rohan Mehta ₹420 due, Ishaan Patil ₹650 due, and Kabir Rao clear. Those same dues are the open khata on My statement.

### Bookings & events

Bookings keeps the slot grid, holds, deposits, cancellations, and no-shows. The page label is Bookings. Group it with Parties & tournaments.

Parties & tournaments keeps party, birthday, and corporate packages with a deposit and an enquiry form; tournament brackets with entry fees via Zoho UPI on mygamingslot.com; prizes the cafe pays outside the platform, which the platform only records; and referral coins. Referral coins also stay on Players & coins.

Check in on a booking opens that station on Live floor. In the demo, Aarav Mehta at 7:30 PM on PC-04 and Mira Joshi at 8:00 PM on PS5-2 are reservations whose Check in action lands on that station.

### Customers

Players & coins and Passes & prepaid sit together under Customers. Players & coins keeps CRM segments, non-withdrawable loyalty coins for off-peak hours, and referral coins. Passes & prepaid keeps memberships and prepaid packs. Keep referral coins on this page and on Parties & tournaments.

### Grow

Pricing, WhatsApp alerts, and Idle hours & profit proof sit together under Grow. Empty-hour fill is one story across these three pages.

Pricing keeps custom rates per station and time slot (peak/off-peak, weekday/weekend, console/PC type, happy hours, packages, per-controller PS5 pricing, rounding, minimum session, billing step, student and morning rates), demand-based variable pricing per venue and per station type (PC, PS5, console), automatic peak/off-peak adjustment, and AI suggestions the owner accepts or overrides with one tap. The demo suggestions include PC ₹150 to ₹100 and PS5 ₹220 to ₹260.

Idle hours & profit proof is the growth proof: empty-hour fill, one-tap WhatsApp offers, and the month-one proof report. The demo leads with Month-1 extra gain ₹46,500.00. True profit per station after electricity and AC stays a later phase, because PC power is only about ₹2-5/hour and rent and staff dominate. Keep that later-phase note on this page. Payout and day-close figures stay in My money.

### WhatsApp alerts

WhatsApp alerts is one guided path, in this order. Keep every existing WhatsApp feature on the path. A cafe that is not set up yet must be able to finish it. The Bandra Arena demo may show steps already done, and the steps stay visible in this order:

1. Connect the number.
2. Confirm the consent ledger (send-cost preview included).
3. Arm owner alerts for when the owner is off the floor: idle peak station, big discount, drawer mismatch, no-show.
4. Set guest automations: booking confirmations, reminders, no-show follow-up, win-back and off-peak offers, and the review request. Every customer gets the same review link, with no rewards for reviews.
5. Show the send-cost preview.
6. Send the first off-peak blast (the one-tap idle-hour offer).

WhatsApp automations stay configured per cafe tenant. The demo may show 4 owner alerts already armed, a consent ledger at 4 of 5, and an off-peak blast preview at ₹1.92, as progress on this same path.

### My money

My money is the account group. Rebuild `/studio/finance` as My statement, the single account screen. Keep every finance feature, and gather on this screen what used to be split apart: earnings, charges totalled, payouts, khata due, day close, and GST export.

Lead with today's action, then the statement. Today's action is what to collect or settle today: open khata, pending settlement, unreviewed leak flags, and close shift. In the demo those are khata of ₹420 and ₹650, pending settlement ₹210.00, and unreviewed leak flags totalling ₹140.00.

My statement shows one clearly dated earnings total for this cafe. Label every other money figure with its window in plain words (today, this payout, these settled bills, month-one proof). The figures in Demo data are the ones that must share those labels.

GST export stays an action on My statement: one-click CSV and one-click JSON, labelled with GST service code (SAC 9996), and tax deducted on online payouts (194-O / TCS). View statement and Export GST on Today open this screen.

Day close & cash drawer sits in My money. Keep the drawer, the manual UPI entry, and the cash-leak flags here. The UPI field is labelled UPI reference number. Also show day-close totals on My statement. The demo drawer shows opening float ₹2,000.00 and expected drawer ₹2,770.00. Counted drawer cash and the manual UPI amount start empty; staff type them.

Each collected payment (cash, UPI, or khata) appears on My statement, so the chain from booking to session to bill to payout is visible. Sample ledger rows are lines that came from a settled bill, not a disconnected list.

State fee rates only on My statement and Your charges. Other pages may link to Your charges. They must quote the same rates when they mention the deal, and they must not print a second, different rate. The keep line, when shown, is "You keep ₹99,060 of every ₹1,00,000 booked online".

### Payments the cafe collects from Book My Game

This subsection is the owner-facing money view of the Commercial model. It does not replace those bullets. Show it on My statement.

#### Who pays the cafe

Show the accumulated payments the cafe collects from Book My Game (mygamingslot.com): payouts owed to the cafe, a running balance, payout history, and the next payout date.

#### Set per cafe in admin

Payout frequency is weekly or monthly, decided cafe by cafe, and set only in the admin panel. It is not a fixed platform rule. Studio shows the setting that applies to this cafe, with the label "Set by Book My Game — shown here for your café". The Bandra Arena demo is on weekly payout.

#### Tied to the deposit-linked fee

The optional refundable deposit is ₹5,000-15,000 based on cafe size, refunded 100% on exit, in return for a lower per-booking fee. Each cafe's deposit-linked per-booking charge is set per cafe in the admin panel. Show these tiers on Your charges and on My statement:

- ₹0 deposit: 0.59%, shown as 0.50% plus 18% GST.
- ₹5,000 (12 stations or fewer): 0.45%.
- ₹10,000 (13-25 stations): 0.35%.
- ₹15,000 (26 or more stations, or multi-zone): 0.25%.

Each tier also passes through about 0.59% Zoho UPI at cost. The walk-in fee is ₹0. The player convenience fee is ₹5 or less and is not deducted from the cafe.

The live demo cafe is on the ₹10,000 / 0.35% tier. The calculator nets ₹99,060.00 on ₹1,00,000 booked online, a ₹240.00 saving versus the 0.59% open tier. Say that as "You keep ₹99,060 of every ₹1,00,000 booked online".

#### Statement lines

Every payout line shows four amounts: gross, the platform (Book My Game) share, the gateway fee, and the net. The platform share is its own line. The gateway vendor name sits in a detail line ("Payout to your bank"); the line the owner scans is the gateway fee.

On the demo sample, gross online bookings are ₹84,500.00, the Book My Game share is ₹295.75 (0.35%), the gateway fee is ₹498.55 (Zoho, at cost), and the net is ₹83,705.70. The player convenience fee is not a deduction from that net.

### Team & security

Staff & PINs and Activity log sit under Team & security. Staff & PINs keeps shifts, attendance with PIN check-in, and the screen that shows staff what the owner can see. Payroll is later. There is no selfie check-in. Activity log keeps the history of price overrides, voids, locks, and cash closes.

Cash-leak flags stay on Day close & cash drawer: voids and discounts, manual time edits, and drawer variance. Also add a Team & security shortcut named Staff leak flags that opens those same flags. The demo has 2 unreviewed flags totalling ₹140.00 and 4 leak rows. Keep the flags in both places.

### Setup

Setup is the last nav group. It holds Café settings, Stations, Outlets, Website & domain, Add-ons, and Your charges.

Café settings keeps venue details, tax receipts, and operational rules. Stations keeps inventory and rates for PCs, PS5 lounges, VR zones, specs, and lock agents. It is not a second live floor. Outlets keeps outlet switching. Multi-branch comparison stays out of v1 (later); the Outlets page itself stays.

Website & domain keeps the free branded subdomain `<slug>.mygamingslot.com` with an editable website template, custom external domain management, and tenant-scoped API keys. Link to Your charges for the fee. Do not restate a different rate on this page.

Add-ons keeps optional extras. The demo extras are WhatsApp Pro at ₹0.48 per message, Dynamic Demand & AI Pricing at ₹599 per month, Tournament Brackets at ₹399 per month, and Custom Domain SSL at ₹299 per month. Walk-in billing stays free.

Your charges is the cafe's deal (`/studio/subscription`). Show the deposit-tier table from the Commercial model, the payout frequency for this cafe, and the ₹1,00,000 calculator. Keep the payout-frequency and deposit-tier controls. Label them "Set by Book My Game — shown here for your café". The owner screen does not say Admin Console (Planned) or Admin app: Planned.

### Core Studio features

- WhatsApp automations, on the guided path under WhatsApp alerts: booking confirmations, reminders, no-show follow-up, win-back and off-peak offers, review request.
- Custom pricing per station and time slot: peak/off-peak, weekday/weekend, console/PC type, happy hours, packages, per-controller PS5 pricing, rounding/minimum-session/billing-step rules, student and morning rates. Shown on Pricing.
- Dynamic and intelligent pricing:
  - demand-based variable pricing per venue and per station type (PC, PS5, console)
  - automatic peak/off-peak adjustment
  - AI pricing suggestions the owner accepts or overrides with one tap
- Walk-in management: three-tap counter, live station status, timers, extensions, walk-in vs online conflict handling. Counter buttons use Collect payment, Check in, Start play, Add food, End & settle, and Close shift, on Live floor.
- Online booking management: slot grid, holds, deposits, cancellations, no-shows. The page label is Bookings. Check in opens that station on Live floor.
- Food court/menu management if the cafe has one: menu items, snacks added to the session bill, basic stock. The page label is Food, drinks & running tabs, with khata as the subtitle for regulars who pay later. Snacks land on the same session bill as End & settle.
- Revenue-growth tools: memberships and prepaid packs, non-withdrawable loyalty coins to fill off-peak hours, khata (customer credit) and split bills, day-close drawer, CRM segments, analytics (utilisation, revenue per station, peak heatmap), staff roles. Page labels: Passes & prepaid, Players & coins, Food, drinks & running tabs, Day close & cash drawer, Idle hours & profit proof, and Staff & PINs. Referral coins stay on Players & coins and on Parties & tournaments.

### Owner gaps that survived specialist review

- PC locking tied to a bill: a mock in the demo, with a real lock through a partner cafe-client later. Lock is an action on Live floor.
- Cash-leak flags by staff member: voids/discounts log, manual time edits, drawer variance. Keep the flags on Day close & cash drawer, and add a Team & security shortcut named Staff leak flags.
- Remote WhatsApp alerts for the owner when off the floor: idle peak station, big discount, drawer mismatch, no-show. These are step 3 of the WhatsApp alerts path.
- True profit per station after electricity and AC: later phase, since PC power is only about ₹2-5/hour and rent and staff dominate.
- Idle-hour analytics with one-tap WhatsApp offers. Shown on Idle hours & profit proof, and as the last step of the WhatsApp alerts path.
- Staff shifts and attendance with PIN check-in. Payroll later. The page label is Staff & PINs.
- Party, birthday and corporate packages with a deposit and an enquiry form. Shown on Parties & tournaments, under Bookings & events.
- Referral rewards in coins. Keep them on Players & coins and on Parties & tournaments.
- Tournament brackets with entry fees via Zoho UPI on mygamingslot.com. Cafes pay prizes outside the platform, which only records them.
- Also: settlement/payout statement, one-click data export, WhatsApp consent ledger with a send-cost preview, month-one proof report, a screen showing staff what the owner can see, GST invoice plus daily accounting export. The statement, the export, the GST invoice, and the daily accounting export live on My statement. The consent ledger is a step on the WhatsApp alerts path. The month-one proof report is Idle hours & profit proof. The staff-visibility screen is Staff & PINs.

### Specialist trims

- Out of v1 (later): hardware inventory, Instagram prompts, competitor pricing, multi-branch.
- Cut entirely: staff selfie check-in, gift cards (break the no-cash-out coin rule), streaks and tiers (push minors to play more), and hiding low scores from the Google review ask (breaks Google policy). Every customer gets the same review link, with no rewards for reviews.

### Demo priorities (pitch-visit order)

These seven items are the order for a pitch visit. On Today they sit behind the Demo script link. They are not the opening layout of the working day.

1. Filling empty hours
2. The fast counter
3. Cash control
4. WhatsApp alerts
5. Party enquiries
6. GST export
7. A clear payout statement

### Demo data

Mock data is fine. On a pitch visit it has to match the day and the lists on screen.

- Demo dates use the current date. The header clock and the Bookings calendar follow the actual demo day. A header stuck on a day such as Sun, 29 Nov, or a Bookings calendar stuck on a week such as 23-29 Nov 2026, fails this rule when the visit is a later day.
- Count labels match the lists they describe. Sessions must not show Live 5 and Paused 1 against 6 register rows. Live floor's locked count must equal the stations that are locked, so a separate "4 locked" count is only shown when 4 stations are locked. Bookings must not show Today 2 and Needs check-in 4 against 6 register rows unless the rows actually split that way.
- Leave Counted drawer cash and the manual UPI amount empty. Staff type them. Show the expected drawer beside the empty counted field. Do not pre-fill the expected total (demo expected drawer ₹2,770.00) into counted cash, and do not pre-fill a sample amount into the UPI amount.
- Reconcile the mock money figures, or label each one with its window in plain words, so they can sit beside the single dated earnings total on My statement. The demo figures that need a window are: net revenue today ₹29,140.00 on Today; settled sample ₹3,860.00 from 5 settled items, drawer expected ₹2,770.00, and pending settlement ₹210.00 on My money; idle-hours gross ₹72,470.00 and Month-1 extra gain ₹46,500.00 on Idle hours & profit proof; statement sample gross online ₹84,500.00 netting ₹83,705.70 on My statement (with the Book My Game share ₹295.75 and gateway fee ₹498.55 shown as their own lines).
- `/studio/finance` renders My statement: today's action, the payout lines, the running balance, payout history, the next payout date, and the GST export. The finished screen is the statement, not an empty skeleton.

### Multi-tenant architecture

Keep the product consistent with three interfaces: customer storefronts (`apps/customer`), the Studio dashboard (`apps/studio`), and platform admin. There is no admin app in the repo yet — platform admin is planned. On the cafe-owner screen, payout frequency and the deposit tier (set for this cafe in admin) use the label "Set by Book My Game — shown here for your café". Keep those controls on Your charges. The owner screen does not say Admin Console (Planned) or Admin app: Planned. A fourth component, the Book My Game MCP server, is planned on the same demo scope. It is specified in Book My Game MCP server, and the diagram in that section is the component map for these interfaces, cafe subdomain sites, the MCP server, the booking engine, Zoho UPI, and WhatsApp alerts.

- WhatsApp automations configured per cafe tenant.
- Every cafe gets a free branded subdomain `<slug>.mygamingslot.com` with an editable website template, plus custom external domain management.
- Tenant-scoped API keys for external websites and third-party integrations.
- Booking-website provisioning: all bookings and Zoho UPI payments route through the Book My Game platform (mygamingslot.com), including from custom domains.
- Book My Game MCP server (planned, demo scope): AI assistants book through the same booking engine and APIs. See Book My Game MCP server.

### Book My Game MCP server

There is no MCP server in the repo yet — the Book My Game MCP server is planned, on the same demo scope as the rest of this file. It is a first-class architecture component beside the customer site, cafe subdomain sites, Studio, and platform admin. Model Context Protocol (MCP) is the wire the AI tool speaks. Book My Game stays the system of record.

#### Purpose

Any player can connect Book My Game to Claude, ChatGPT, Grok, or any other MCP-capable AI tool and book a gaming cafe in natural language. A request such as "book a gaming cafe for me for Valorant tomorrow 7pm near Borivali" is searched, priced, held, and paid inside that chat. The confirmation (booking id, cafe, station, time, and amount) returns in the same conversation. The player stays in the chat for the whole booking.

#### One-click connect

The server is a remote MCP server over Streamable HTTP at a stable URL, `https://mcp.mygamingslot.com/mcp`. The customer site offers a Connect to Claude, Connect to ChatGPT, and Connect to Grok button. Each button opens that client's remote-MCP connect flow with the stable URL already filled in. Setup is that one click. The button hands the client the URL, so the player never assembles headers, a client id, or a token by hand.

Auth is OAuth 2.1 with PKCE (S256), as the MCP authorization spec requires:

- Protected-resource metadata (RFC 9728) on the MCP host, advertised from the Streamable HTTP `WWW-Authenticate` challenge, so the client can discover the authorization server.
- Authorization-server metadata (RFC 8414) on the Book My Game account host.
- Dynamic client registration (RFC 7591), so any MCP client can register itself.

The authorization server is the existing Book My Game customer account. The player signs in with phone OTP on that account, then approves scopes on a consent screen. The screen uses player language and these scopes:

- `cafes:read` — see cafes, live prices, and public offers.
- `bookings:read` — see your bookings.
- `bookings:write` — book, reschedule, and cancel. A granted scope lets the client call the tool. Every write still waits for an explicit yes in the chat, including the price.

The authorization server issues access tokens and refresh tokens. The client refreshes access without another OTP until the refresh token expires or the player revokes it. Refresh tokens rotate on use. Customer account settings list connected AI assistants and offer Revoke. Revoke invalidates that client's refresh and access tokens immediately, and the MCP server rejects them on the next call.

The MCP server applies per-user rate limits, keyed by the Book My Game user id. Write tools have a tighter ceiling than reads. Unauthenticated discovery is limited per client IP. A call over the limit returns a rate-limit error and does not hold a slot or create a booking.

#### Tool surface

Read-only discovery tools may run with no signed-in player. They publish `readOnlyHint: true`. Write tools (`create_booking`, `reschedule_booking`, `cancel_booking`) require a signed-in player with `bookings:write`, and they require explicit user confirmation in the chat before the client calls them. Write tools publish `destructiveHint: true` and `idempotentHint: false`. `list_my_bookings` is read-only and requires `bookings:read`.

**`search_cafes`** — read-only, unauthenticated allowed.

- Inputs: location or area, or a station; game (for example Valorant); platform `PC`, `PS5`, or `VR`; date and time; party size; price range.
- Outputs: matching cafes. Each row has cafe id, name, area, distance, platforms on the floor, and a starting price for the requested time.

**`get_cafe_details`** — read-only, unauthenticated allowed.

- Inputs: cafe id.
- Outputs: name, address and area, station inventory by type, games, opening hours, the rate card, and the cancellation summary the player would see on that cafe's page.

**`check_availability`** — read-only, unauthenticated allowed.

- Inputs: cafe, station type, date, time, duration.
- Outputs: open slots for that request. Each slot includes the live dynamic price for that cafe and station type (the same demand-based price Pricing uses).

**`create_booking`** — write. Confirmation required. Annotations: `destructiveHint: true`, `idempotentHint: false`.

- Inputs: cafe, station type, date, time, duration, party size, game, the price the player confirmed, `user_confirmed: true`, and an idempotency key for a retry of this same confirmation.
- The server accepts the call only when `user_confirmed` is set and the confirmed price matches the live price. It then holds the slot the same way Bookings holds a slot. Payment is a Zoho UPI payment link returned to the chat, or the player's already-saved Zoho UPI method charged through the existing customer payment flow. The UPI PIN and card details stay on the Zoho payment page.
- Outputs: booking id and a confirmation: cafe, station, start, duration, amount, and payment state. A retry with the same idempotency key returns the original booking.

**`list_my_bookings`** — read-only, sign-in required.

- Inputs: optional status (`upcoming`, `past`, `cancelled`) and an optional date window.
- Outputs: the player's bookings. Each row has booking id, cafe, station, start, duration, status, amount, payment state, and source.

**`reschedule_booking`** — write. Confirmation required. Annotations: `destructiveHint: true`, `idempotentHint: false`.

- Inputs: booking id, new date, time, duration, station type when it changes, the new price the player confirmed, `user_confirmed: true`, and an idempotency key.
- The server re-checks availability and the live price, and it applies the same cancellation window as `cancel_booking`. Inside the non-refundable window it returns that policy result and leaves the original booking in place, unless the cafe grants the existing goodwill reschedule. When the new hold succeeds, the previous slot is released.
- Outputs: the updated booking id and confirmation (cafe, station, start, duration, amount, payment state).

**`cancel_booking`** — write. Confirmation required. Annotations: `destructiveHint: true`, `idempotentHint: false`.

- Inputs: booking id, `user_confirmed: true`, and an idempotency key.
- Applies the customer refund policy already used on the customer site. Free cancellation is available at least 2 hours before slot start. Inside those 2 hours, and on a no-show, the booking is non-refundable unless the cafe grants a goodwill reschedule. Pay-at-cafe bookings collect no online payment, so cancellation has no monetary refund. If the cafe does not provide the booked station within 15 minutes of start (the venue grace), the player gets a 100% refund, including any gateway fee, or priority rebooking. The platform cancellation fee is ₹0. Approved refunds go back through Zoho Payments to the original UPI or card, typically within 5–7 business days, including the existing Zoho gateway-fee handling on an eligible cancellation.
- Outputs: cancellation state, the rule that applied, any refund amount, and the refund destination.

**`get_offers`** — optional, read-only.

- Inputs: cafe or area, and date and time.
- Outputs: off-peak coin offers and public deals the player can use on a booking. Public deals may be read with no sign-in. The player's coin balance requires `cafes:read` on a signed-in account.

#### Placement

The MCP server is a thin adapter over the same booking engine and APIs the customer site (`apps/customer`), cafe subdomain sites, and tenant-scoped API keys already use. An MCP booking is an online booking on that engine. It appears in the cafe's Studio dashboard the way any online booking does, with source `AI assistant (MCP)`. Check in on that booking opens the station on Live floor. The booking follows that cafe's per-booking fee, payout frequency, and deposit tier. Those rates stay on Your charges and My statement. WhatsApp booking confirmations still follow that cafe's WhatsApp alerts path, because the booking is an ordinary online booking.

#### Architecture diagram

```mermaid
flowchart TB
  Claude[Claude]
  ChatGPT[ChatGPT]
  Grok[Grok]
  OtherClients[Other MCP clients]
  OAuth["OAuth 2.1 server"]
  MCP["Book My Game MCP server"]
  CustomerSite["Customer site apps/customer"]
  CafeSites["Cafe subdomain sites"]
  Studio["Studio dashboard apps/studio"]
  Admin["Platform admin planned"]
  Engine["Booking engine and API"]
  Zoho["Payments Zoho UPI"]
  WhatsApp["WhatsApp alerts"]

  Claude -->|"Streamable HTTP"| MCP
  ChatGPT -->|"Streamable HTTP"| MCP
  Grok -->|"Streamable HTTP"| MCP
  OtherClients -->|"Streamable HTTP"| MCP
  Claude -.->|phone OTP and consent| OAuth
  ChatGPT -.->|phone OTP and consent| OAuth
  Grok -.->|phone OTP and consent| OAuth
  OtherClients -.->|phone OTP and consent| OAuth
  MCP --> OAuth
  CustomerSite --> Engine
  CafeSites --> Engine
  MCP -->|"same booking API"| Engine
  Studio --> Engine
  Engine -->|"online bookings"| Studio
  Admin --> Engine
  Engine --> Zoho
  Engine --> WhatsApp
```

Claude, ChatGPT, Grok, and other MCP clients call the MCP server over Streamable HTTP at `https://mcp.mygamingslot.com/mcp`. Dotted arrows are the OAuth 2.1 sign-in (phone OTP) and the scope consent screen. The MCP server, the customer site, cafe subdomain sites (`<slug>.mygamingslot.com` and custom domains), Studio (`apps/studio`), and platform admin (planned) all use the one booking engine and its tenant-scoped API. The engine takes payment on Zoho UPI and sends WhatsApp alerts. Bookings created through the MCP server land in Studio with source `AI assistant (MCP)`.

#### Status

Planned, demo scope, marked the same way platform admin is marked: specified here, and not in the repo yet. A pitch may show the connect buttons and a scripted chat confirmation against mock tools. The live safety rules still hold for any demo that can create a booking:

- A booking, reschedule, or cancellation runs only after the player confirms that action in the chat. `create_booking` also requires the player to confirm the price, and the server rejects a price that does not match the live hold.
- Payment always runs through the existing Zoho UPI gateway, as a payment link in the chat or as the saved method on the customer account.

### Commercial model

- Baseline: pay per completed booking, no monthly fee, customer convenience fee of ₹5 or less. The convenience fee is not deducted from the cafe.
- Optional refundable deposit of ₹5,000-15,000 based on cafe size, refunded 100% on exit, in return for lower per-booking fees. Each cafe's deposit-linked per-booking charge is set per cafe in the admin panel.
- Payout frequency (weekly or monthly) is decided cafe by cafe and set only in the admin panel. It is not a fixed platform rule.
- These admin settings (payout frequency, deposit-linked pricing) are part of the demo scope shown in Studio, on Your charges and on My statement, labelled "Set by Book My Game — shown here for your café".
- Your charges shows this deposit-tier table. My statement uses the same tiers and does not restate a different rate. Each tier also passes through about 0.59% Zoho UPI at cost. The walk-in fee is ₹0. The player convenience fee is ₹5 or less.
  - ₹0 deposit: 0.59%, shown as 0.50% plus 18% GST.
  - ₹5,000 (12 stations or fewer): 0.45%.
  - ₹10,000 (13-25 stations): 0.35%.
  - ₹15,000 (26 or more stations, or multi-zone): 0.25%.
- The owner-facing account for this model — balance, payout history, next payout date, and statement lines — is Payments the cafe collects from Book My Game.
