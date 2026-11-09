# BharosaCOD — Supabase + Vercel Deployment Guide

## Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com) → **New Project**
2. Set project name: `bharosacod-production`
3. Set database password (save this!)
4. Region: **Southeast Asia (Singapore)** — closest to Nepal
5. Click **Create Project** (takes ~2 min)

---

## Step 2: Get Database Connection Strings

Go to: **Project Settings → Database → Connection string**

You need **two** URLs:

| Name | Where | Use |
|------|-------|-----|
| `DATABASE_URL` | **Transaction pooler** tab → URI (port 6543) | Prisma at runtime (serverless-safe) |
| `DIRECT_URL` | **Session pooler** tab → URI (port 5432) | Prisma migrations only |

They look like:
```
DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true
DIRECT_URL=postgresql://postgres.[ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:5432/postgres
```

---

## Step 3: Setup Database Schema in Supabase

You have **two easy ways** to set up the database in Supabase:

### Method A: Supabase SQL Editor (Fastest — 1 Click, No Terminal)
1. Open your project on [supabase.com](https://supabase.com).
2. Go to **SQL Editor** (left sidebar) -> click **New Query**.
3. Copy the entire contents of [`supabase/complete_setup.sql`](file:///Users/abdulhadi/Desktop/Projects/Nepal/Nepal_IT_Market/Anti_Project/bharosa-cod/supabase/complete_setup.sql).
4. Paste into the SQL editor and click **Run** (green button).
5. All 6 tables, indexes, relations, and seed data (merchant, demo orders, fraud blacklist) will be created immediately!

*(Alternatively, you can run [`supabase/01_schema.sql`](file:///Users/abdulhadi/Desktop/Projects/Nepal/Nepal_IT_Market/Anti_Project/bharosa-cod/supabase/01_schema.sql) followed by [`supabase/02_seed.sql`](file:///Users/abdulhadi/Desktop/Projects/Nepal/Nepal_IT_Market/Anti_Project/bharosa-cod/supabase/02_seed.sql) if you prefer running schema and seed separately).*

### Method B: Via Prisma CLI
```bash
# In your project folder:
cd bharosa-cod

# Update your .env with Supabase URLs, then:
npx prisma db push

# Seed initial merchant + test data:
npx tsx prisma/seed.ts
```

---

## Step 4: Deploy to Vercel

### Option A: Vercel CLI (fastest)
```bash
npm i -g vercel
vercel login
vercel --prod
```

### Option B: GitHub + Vercel Dashboard
1. Push code to GitHub: `git push origin main`
2. Go to [vercel.com](https://vercel.com) → **New Project** → Import from GitHub
3. Select the `bharosa-cod` repo
4. Framework: **Next.js** (auto-detected)

---

## Step 5: Set Environment Variables in Vercel

In Vercel Dashboard → **Project → Settings → Environment Variables**, add:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | Your Supabase transaction pooler URL |
| `DIRECT_URL` | Your Supabase direct URL |
| `NEXTAUTH_SECRET` | Generate: `openssl rand -base64 32` |
| `NEXT_PUBLIC_BASE_URL` | `https://your-app.vercel.app` |
| `ESEWA_MERCHANT_CODE` | Your eSewa merchant code |
| `ESEWA_SECRET_KEY` | Your eSewa secret key |
| `ESEWA_BASE_URL` | `https://epay.esewa.com.np` (production) |
| `KHALTI_SECRET_KEY` | Your Khalti secret key |
| `KHALTI_BASE_URL` | `https://khalti.com` (production) |

---

## Step 6: Run Production Migration

After first deploy, in Vercel Dashboard → **Project → Functions → Terminal** (or locally with Supabase URLs in .env):

```bash
npx prisma migrate deploy
npx tsx prisma/seed.ts
```

---

## Local Development (without Docker)

```bash
# 1. Use Supabase free tier — just set your .env:
cp .env.example .env
# Edit .env with your Supabase URLs

# 2. Push schema + seed:
npx prisma db push
npx tsx prisma/seed.ts

# 3. Start dev server:
npm run dev
# → http://localhost:3000
```

---

## Default Login Credentials (Demo)

After seeding:
- **Email:** `owner@kathmanduurbangadgets.com.np`
- **Password:** `BharosaCOD@2083!`

---

## Production Checklist

- [ ] Supabase project created (Singapore region)
- [ ] `DATABASE_URL` and `DIRECT_URL` set in Vercel
- [ ] `NEXTAUTH_SECRET` set (production random value)
- [ ] `NEXT_PUBLIC_BASE_URL` set to your Vercel URL
- [ ] eSewa production keys configured
- [ ] Khalti production keys configured
- [ ] `npx prisma migrate deploy` run on production DB
- [ ] `npx tsx prisma/seed.ts` run to create first merchant
- [ ] Custom domain registered at Vercel (e.g., `bharosacod.com.np`)

