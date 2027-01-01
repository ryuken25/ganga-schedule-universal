# Ganga Schedule Universal

Premium monthly work schedule calendar — **Neon Postgres**, **no Google Sheets**.

## Stack
- Next.js 14 App Router + TypeScript
- Neon Postgres (`@neondatabase/serverless` + Drizzle)
- Tailwind + Framer Motion
- Deploy: Vercel (`sin1`)

## Features
- Monthly calendar (Sun–Sat)
- Prev / Next / Today
- Shift colors: 日勤 / 夜勤入 / 夜勤明 / 休み / 有給
- Detail modal
- Auto monthly themes + manual override (localStorage)
- Particle toggle
- Year page: one square per day, 12 months x 31 days. Sheets (name, icon, options, colours) are edited on the site
- PIN page in front of everything: `VIEWER_PIN` can look, `ADMIN_PIN` can change things (shifts too, from the day card). The cookie lasts 1 year and stops working when that PIN changes
- API: `GET /api/schedules?year=2026&month=7` (PIN cookie, or header `x-admin-password`)
- Admin upsert: `POST /api/admin/schedules` + header `x-admin-password`

## Local
```bash
cp .env.example .env.local
# set DATABASE_URL + ADMIN_PASSWORD
npm i
npm run seed
npm run dev
```

## Seed
One-time seed JSON in `data/schedules.seed.json` (Jan–May from legacy export + July 2026 photo data).

```bash
npm run seed
```

## Env
```
DATABASE_URL=postgresql://...
ADMIN_PASSWORD=...
VIEWER_PIN=....
ADMIN_PIN=....
PIN_SECRET=...
```

## License
MIT
