# OneQR — one code, everything

One branded QR code replaces the five codes a restaurant or resort usually puts on a table: menu, room ordering, payment, tours, reviews and guest messages.

The customer buys an outcome, not software: they pay, get a live link and a printable QR card, and never install anything.

## What is in this repo

- `/onboard` — five-minute setup wizard: business details, logo, brand colours and guidelines, button toggles, AI key, agent choice.
- `/q/[slug]` — the single-code guest hub with all enabled buttons and the built-in agent chat.
- `/m/[slug]` — the guest menu, shared cart, table ordering, bill requests and live staff panel (the upstream engine).
- `/admin` — owner dashboard: live orders, menu editor, tables, analytics, settings.
- `/api/onboard` — creates the venue, owner account and tables in one transaction.
- `/api/agent` — server-side agent call using the owner's own AI key. The key is never sent to the browser.

## Run locally

```bash
npm ci
cp .env.example .env
# set SESSION_SECRET and DATABASE_URL in .env
npm run db:seed     # optional demo venue
npm run dev
```

Open `http://localhost:3000/onboard` to create your first venue, or `/m/demo?table=1` for the seeded guest page. Demo staff login: `admin@sofra.local` / `sofra123`.

## Deploy

Designed for a small VPS (Coolify or plain Node). Runtime needs Node 18+ and SQLite; no separate database server and no GPU.

```bash
npm run build
npm start
```

The SQLite file lives in `data/` and uploaded logos in `public/uploads/`. Both must be persistent volumes. Measured installed footprint should be checked on the target host before deploy; source is under 1 MB, the runtime is normally a few hundred MB.

## Selling it

- **DIY:** customer runs `/onboard` themselves, pastes their own AI key.
- **Done for you:** we run onboarding, import the menu and brand guide, print the cards, and keep it updated. Charge more.

Never show the upstream project name, licence or parts list on a customer-facing page. Sell the outcome.

## Licence and attribution

This product is a modified derivative of the Apache-2.0 licensed Sofra project by NecmiKural. The upstream `LICENSE` is preserved unchanged and `NOTICE.md` records the changes. Apache-2.0 permits commercial redistribution with attribution, licence text and change notices kept intact.
