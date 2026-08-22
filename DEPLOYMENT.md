# Deployment Guide

## Architecture — where each piece runs

This is a **Next.js + Convex** app. That means:

| Piece | Hosted on | Notes |
|---|---|---|
| Next.js app (UI + `/api/*` routes) | **Vercel** (recommended) | It's a Next.js app — Vercel is the natural fit. |
| Backend (DB + functions) | **Convex Cloud** | Already hosted. You just `npx convex deploy` to create a **production** deployment. |
| Code execution for non-JS langs (optional) | **Render** (Docker) | Only if you want Python/Java/etc. to run server-side. JS/TS already run in-browser. |
| AI | Groq (free) / OpenAI | Called from a Convex action; key lives in Convex env. |

> **You do NOT need both Render and Vercel for the app itself.** Pick **Vercel** for the
> Next.js frontend. Use **Render only** if you additionally want to self-host Piston for
> multi-language execution (see the last section). Render *can* host Next.js too, but
> Vercel is simpler for this stack — don't deploy the frontend to both.

---

## Step 1 — Push the code to GitHub

Vercel deploys from a Git repo.

```
git add -A
git commit -m "Deploy-ready build"
git branch -M main       # if not already on main
git remote add origin https://github.com/<you>/saas-code-editor.git   # if no remote yet
git push -u origin main
```

`.env.local` is gitignored (secrets don't get committed) — you'll re-enter them in Vercel.

---

## Step 2 — Deploy the Convex backend to PRODUCTION

Right now the app talks to your **dev** Convex deployment (`beloved-manatee-412`). For a
real deployment, create a **prod** one:

```
npx convex deploy
```

This pushes your schema + functions to a **production** Convex deployment and prints its
URL (e.g. `https://<name>.convex.cloud`). **Copy that URL** — Vercel needs it.

Then set the backend env vars on the **prod** deployment (they don't carry over from dev):

```
npx convex env set OPENAI_BASE_URL "https://api.groq.com/openai/v1/chat/completions" --prod
npx convex env set OPENAI_MODEL    "llama-3.3-70b-versatile" --prod
npx convex env set OPENAI_API_KEY  "<your-groq-key>" --prod
npx convex env set CLERK_WEBHOOK_SECRET "<your-clerk-webhook-secret>" --prod
# optional: npx convex env set PISTON_URL "<public-piston-url>" --prod
```

> The Convex + Vercel integration can automate this (Vercel runs `npx convex deploy` at
> build time). See <https://docs.convex.dev/production/hosting/vercel>.

---

## Step 3 — Deploy the frontend to Vercel

1. Go to <https://vercel.com> → **Add New Project** → import your GitHub repo.
2. Framework preset: **Next.js** (auto-detected). Build command `next build`, output default.
3. Add **Environment Variables** (Project Settings → Environment Variables). These are the
   `.env.local` values, with **`NEXT_PUBLIC_CONVEX_URL` pointing at the PROD Convex URL**
   from Step 2:

   | Variable | Value |
   |---|---|
   | `NEXT_PUBLIC_CONVEX_URL` | **prod** Convex URL from `npx convex deploy` |
   | `CONVEX_DEPLOY_KEY` | from Convex dashboard → Settings → Deploy Keys (lets Vercel build Convex) |
   | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | your Clerk publishable key |
   | `CLERK_SECRET_KEY` | your Clerk secret key |
   | `NEXT_PUBLIC_STREAM_API_KEY` / `STREAM_SECRET_KEY` | Stream keys (video-enabled if you want real video) |
   | `NEXT_PUBLIC_RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` / `RAZORPAY_WEBHOOK_SECRET` | Razorpay keys (test mode keys are fine for a demo) |
   | `NEXT_PUBLIC_RAZORPAY_PRO_PLAN_ID` / `..._ENTERPRISE_PLAN_ID` | Razorpay plan IDs |
   | `NEXT_PUBLIC_APP_URL` | your Vercel URL, e.g. `https://your-app.vercel.app` |

4. **Deploy.** Vercel builds and gives you a `https://your-app.vercel.app` URL.

---

## Step 4 — Point Clerk at the deployed domain

The app uses a Clerk **dev** instance (`pk_test_…`). Two options:

- **Quick (portfolio):** In the Clerk dashboard, add your Vercel domain to the instance's
  allowed origins / redirect URLs. Dev instances work on custom domains for light use.
- **Proper (production):** Create a Clerk **production** instance, put its `pk_live_…` /
  `sk_live_…` in Vercel, and update `convex/auth.config.ts` `domain` to the new Clerk
  issuer domain, then `npx convex deploy` again. Also point the Clerk **webhook**
  (user sync) at `https://<prod-convex-http-url>/clerk-webhook`.

For a resume/demo, the quick option is usually enough.

---

## Step 5 — Verify

- Visit the Vercel URL → sign in → you land on the dashboard.
- `/code-editor` → Run (JS/TS), Collaborative tab, Suggest/Hints (AI).
- Home → "Become an Interviewer" → Schedule → join a meeting.

---

## Optional — self-host Piston on Render (multi-language execution)

Only needed if you want Python/Java/C++/etc. to execute **server-side** (JS/TS already run
in-browser for free). Piston needs a privileged container.

1. On <https://render.com>, create a **Web Service** from a Docker image, or a **Private
   Service**, using `ghcr.io/engineer-man/piston`.
   - Render's standard containers may not grant the privileges Piston's sandbox needs; if
     it won't start, a small **VPS with Docker `--privileged`** is the reliable route.
2. Expose it over HTTPS, install the runtimes via `POST /api/v2/packages`, and **restrict
   access** (it runs arbitrary code).
3. Point Convex at it: `npx convex env set PISTON_URL "https://<piston-host>/api/v2/execute" --prod`

---

## Resume-ready summary (what to say)

> Full-stack, real-time SaaS coding-interview platform. **Next.js 15 / React 19 / TypeScript**
> on **Vercel**, **Convex** reactive backend, **Clerk** auth, **Stream** video, **Razorpay**
> subscriptions, **Groq/OpenAI** AI assistance, and sandboxed code execution. Real-time
> collaborative editor with live cursors (Convex subscriptions), server-scheduled interview
> reminders, role-based access, and per-plan usage limits.

Tech: Next.js App Router, Convex (queries/mutations/actions + crons), Clerk (JWT ↔ Convex),
Stream WebRTC, Razorpay webhooks, Monaco editor, Tailwind v4 + shadcn/ui.
