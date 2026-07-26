# Setup — Turning On the Remaining Live Features

The codebase is complete. Four features depend on external accounts/credentials you
control. Each is independent; do them in whatever order you need.

> **Where env vars go — this trips people up:**
> - **Convex actions** (AI, code execution) read vars set with `npx convex env set …`.
>   They do **NOT** read `.env.local`.
> - **Next.js** (Clerk, Stream, Stripe client keys) reads `.env.local` and needs a dev
>   restart to pick up changes.

---

## 1. AI (OpenAI) — key already set, needs billing

The `OPENAI_API_KEY` is already set in Convex and authenticates. The account just has
no quota (`429 insufficient_quota`).

1. Go to <https://platform.openai.com/settings/organization/billing>.
2. Add a payment method and buy credits (a $5 minimum is plenty for testing).
3. Wait a few minutes for quota to propagate.
4. Test:
   ```
   npx convex run ai:getCompletion '{"code":"function add(a,b){","language":"javascript"}'
   ```
   Expect `available: true` with a real completion.
5. **Rotate the key** (it was pasted into a chat, so treat it as exposed):
   - Create a new key at <https://platform.openai.com/api-keys>, delete the old one.
   - Re-set it: `npx convex env set OPENAI_API_KEY <new-key>`
6. Optional model override (default `gpt-4o-mini`): `npx convex env set OPENAI_MODEL gpt-4o`

Once there's quota, the editor's **Suggest / Hints** buttons work with no code change.

---

## 2. Multi-language code execution (Piston)

JavaScript/TypeScript already run for real (client-side Web Worker — nothing to do).
Python / Java / C++ / Go / Rust / Ruby / PHP run server-side via Piston, whose public
API (`emkc.org`) went **whitelist-only on 2026-02-15** and now 401s. Two options:

### Option A — get whitelisted on the public API (easiest, free)
1. Contact "EngineerMan" on Discord with your use case (per the 401 message).
2. Once whitelisted, no change needed — `PISTON_URL` already defaults to emkc.org.

### Option B — self-host Piston (full control)
Piston needs a **publicly reachable** host, because execution runs in Convex's cloud —
`localhost` will NOT work.

1. Get a small Linux VPS (DigitalOcean / Hetzner / etc., ~$5/mo) and install Docker.
2. Run Piston (needs `--privileged` for its sandbox isolation):
   ```
   docker run -d --name piston --privileged -p 2000:2000 ghcr.io/engineer-man/piston
   ```
3. Install the language runtimes you want, e.g. Python:
   ```
   curl -X POST http://<SERVER-IP>:2000/api/v2/packages \
     -H "Content-Type: application/json" \
     -d '{"language":"python","version":"3.12.0"}'
   ```
   (Repeat for java, gcc/c++, go, rust, ruby, php.)
4. **Put it behind HTTPS** (a reverse proxy like Caddy gives you TLS + a domain in a few
   lines) and restrict access — this endpoint runs arbitrary code, so don't leave it
   open to the world.
5. Point Convex at it:
   ```
   npx convex env set PISTON_URL https://<your-piston-domain>/api/v2/execute
   ```
6. Test:
   ```
   npx convex run codeSessions:runCode '{"code":"print(2+2)","language":"python"}'
   ```

---

## 3. (Optional) Real multi-party video (Stream)

Video currently runs in local/demo mode because the Stream key has no Video product.
The collaborative-code side works regardless.

1. Go to <https://getstream.io> and create an app **with the "Video & Audio" product enabled**.
2. Copy the API key and secret into `.env.local`:
   ```
   NEXT_PUBLIC_STREAM_API_KEY=<video-enabled key>
   STREAM_SECRET_KEY=<secret>
   ```
3. Restart the dev server (`npm run dev`). Meetings will use real Stream video
   (`EnhancedMeetingRoom`) instead of the local fallback.

---

## 4. (Optional) Real billing (Stripe, for production)

Test keys work in dev. For live payments:

1. In the Stripe dashboard, create **Products/Prices** for Pro and Enterprise; copy the
   price IDs into `.env.local` (`NEXT_PUBLIC_STRIPE_PRO_PRICE_ID`, `..._ENTERPRISE_PRICE_ID`).
2. Put your **live** secret + publishable keys in `.env.local`
   (`STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`).
3. Add a webhook endpoint in Stripe pointing at `https://<your-domain>/api/stripe/webhook`,
   copy its signing secret into `STRIPE_WEBHOOK_SECRET`.
4. Deploy the app to a public domain (Vercel) so Stripe can reach the webhook. (The
   middleware already allows `/api/stripe/webhook` through Clerk.)

---

## Keep Convex running

For the cron jobs (presence cleanup) and scheduled interview reminders to keep firing —
and for future code changes to sync — run `npx convex dev` in a terminal and leave it
open. A one-off `npx convex dev --once` deploys but doesn't keep watching.

---

## Quick reference — every env var

| Variable | Set where | Purpose |
|---|---|---|
| `OPENAI_API_KEY` | Convex (`convex env set`) | AI suggestions/hints |
| `OPENAI_MODEL` | Convex (optional) | Override AI model (default `gpt-4o-mini`) |
| `PISTON_URL` | Convex (optional) | Server-side multi-language execution endpoint |
| `NEXT_PUBLIC_STREAM_API_KEY` / `STREAM_SECRET_KEY` | `.env.local` | Video |
| `STRIPE_SECRET_KEY` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` / `STRIPE_WEBHOOK_SECRET` | `.env.local` | Billing |
| `NEXT_PUBLIC_STRIPE_PRO_PRICE_ID` / `..._ENTERPRISE_PRICE_ID` | `.env.local` | Plan price IDs |
