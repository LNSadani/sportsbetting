# IPL 2026 Paper-Money Betting App

A full-stack web app for paper-money betting on IPL 2026 matches. Auto-fetches live fixtures and results, settles bets automatically.

## Quick Start

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npx tsx prisma/seed-matches.ts   # seeds 7 sample IPL matches for immediate demo
npm run dev
```

Open http://localhost:3000

## Environment Setup

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

```
DATABASE_URL="file:./dev.db"
CRICAPI_KEY="get_free_key_at_cricapi_com"
JWT_SECRET="run: openssl rand -base64 32"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

**Getting a CricAPI key:** Sign up free at https://cricapi.com — free tier provides 100 hits/day, sufficient for development and demos.

Without a `CRICAPI_KEY`, the app runs fully with the demo data from the seed script. You can also add matches manually via Prisma Studio (`npx prisma studio`).

## Data Source

**CricAPI (cricketdata.org)** — chosen for its free tier, clean JSON API, and explicit IPL 2026 coverage. Endpoints used:
- `GET /v1/matches` — upcoming fixtures
- `GET /v1/currentMatches` — live matches

Matches are refreshed every 15 minutes via a background `node-cron` scheduler (started in `instrumentation.ts`). If the API fails or is unconfigured, the app shows "No matches" rather than crashing.

## Demo Users

After seeding, three demo users are available:

| Email | Password | Starting Balance |
|-------|----------|-----------------|
| alice@demo.com | demo123 | $100 |
| bob@demo.com | demo123 | $100 |
| carol@demo.com | demo123 | $100 |

## Key Features

- **Betting:** Place bets on upcoming match winners. Bets are locked once a match starts (enforced server-side).
- **Settlement:** Winning bettors receive **5× their wager**. Settlement is idempotent — safe to re-run.
- **Leaderboard:** All users ranked by current balance.
- **Auto-refresh:** Fixtures and results refresh every 15 minutes automatically.

## Manual Controls (Admin API)

```bash
# Trigger an immediate fixture refresh + settlement
curl -X POST http://localhost:3000/api/admin/refresh

# Trigger settlement only
curl -X POST http://localhost:3000/api/admin/settle
```

## Payout Model Note

This app uses a **fixed 5× payout** (bet $10, win $50) rather than market-based odds. This is intentional simplification for a paper-money game. Note that this model is EV-positive for any team with a true win probability above 20% — all IPL teams qualify. In a real sportsbook, odds would be set so the house has an edge.

## Tech Stack

- **Next.js 16** (App Router) + **TypeScript**
- **Tailwind CSS 4**
- **SQLite** via **Prisma 7** + `@libsql/client` adapter
- **jose** for JWT auth (Edge-compatible)
- **bcryptjs** for password hashing
- **node-cron** for background scheduling

## Known Limitations

- CricAPI free tier: 100 requests/day. The 15-minute scheduler makes ~96 requests/day; leave some headroom.
- `matchWinner` field is absent on CricAPI free tier — winner is parsed from the `status` string (e.g. "CSK won by 7 wickets").
- No email verification — any email format is accepted on registration.
- Admin endpoints (`/api/admin/*`) have no auth — add a secret check before deploying publicly.
