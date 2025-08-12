# Ziplyne CRM Starter — v2
Adds three features:
1) **CSV uploader** for outbound leads
2) **Free password wall** (env-based) at `/login`
3) **Microsoft Teams alerts** for Hot (≥70) inbound leads untouched ≥ 2h (Vercel Cron every 15m)

## Deploy steps
Follow the same steps as v1, plus:
- Add env vars in Vercel:
  - `BASIC_PASSWORD` (required for password wall)
  - `TEAMS_WEBHOOK_URL` (optional; enables Teams alerts)
  - `ALERT_MINUTES` (optional; defaults 120)
- Ensure **Build Command** is: `npx prisma migrate deploy && next build`
- `vercel.json` is included for the cron job (`/api/alerts/overdue` every 15m).

## CSV Upload
- UI: left column → **Outbound CSV upload** card
- Accepts `.csv` with headers (case-insensitive):
  - firstName, lastName, email, company, domain, interest, owner, notes, sourceDetail
- Route: `POST /api/upload-csv` (multipart). Parses, upserts, returns counts.

## Password Wall
- Set `BASIC_PASSWORD` in env.
- Visit `/login`, enter password once → sets an encrypted cookie.
- Middleware protects all pages except `/login` and `/api/*` (webhooks still work).

## Teams Alerts
- Create a Teams channel **Incoming Webhook** → paste URL into `TEAMS_WEBHOOK_URL`.
- Vercel Cron hits `/api/alerts/overdue` every 15 minutes.
- It finds inbound leads with `scoreBand='Hot'`, `status='New'`, and **no activities** in the last `ALERT_MINUTES` since `firstSeenAt` → posts a card to Teams.
