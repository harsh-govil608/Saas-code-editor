# SaaS Code Editor — Complete Technical Documentation

> **Purpose of this document.** This is an exhaustive, reasoning-first technical
> reference for the entire codebase. If you read and understand this end to end,
> you understand the project: every table, every backend function, the auth
> model, the real-time engine, the payment state machine, every route, every
> component (and which are real vs. demo), the styling system, the build config,
> and the design reasoning + trade-offs behind all of it. It is written to be
> learned from and to be defended in a technical interview.
>
> Line references (`file.ts:NN`) point at the real source so you can verify every
> claim. Where the code has bugs or shortcuts, this document says so plainly —
> knowing your own system's weaknesses is the mark of understanding it.

---

## Table of Contents

1. [What the application is](#1-what-the-application-is)
2. [The technology stack — what & why](#2-the-technology-stack--what--why)
3. [Architecture overview](#3-architecture-overview)
4. [Project structure](#4-project-structure)
5. [Convex fundamentals (mental model)](#5-convex-fundamentals-mental-model)
6. [The data layer — schema, every table](#6-the-data-layer--schema-every-table)
7. [Backend functions — every Convex function](#7-backend-functions--every-convex-function)
8. [Authentication & authorization](#8-authentication--authorization)
9. [Deep dive: real-time collaborative editing](#9-deep-dive-real-time-collaborative-editing)
10. [Deep dive: code execution](#10-deep-dive-code-execution)
11. [Deep dive: video (Stream.io)](#11-deep-dive-video-streamio)
12. [Deep dive: payments (Razorpay)](#12-deep-dive-payments-razorpay)
13. [Frontend architecture — routing, pages, hooks](#13-frontend-architecture--routing-pages-hooks)
14. [The component layer — real vs. demo](#14-the-component-layer--real-vs-demo)
15. [Styling system](#15-styling-system)
16. [Build & configuration](#16-build--configuration)
17. [Environment variables](#17-environment-variables)
18. [End-to-end flow walkthroughs](#18-end-to-end-flow-walkthroughs)
19. [Design patterns & reasoning summary](#19-design-patterns--reasoning-summary)
20. [Known issues, bugs & technical debt](#20-known-issues-bugs--technical-debt)
21. [Interview Q&A](#21-interview-qa)
22. [Glossary](#22-glossary)

---

## 1. What the application is

A **real-time collaborative coding-interview platform** delivered as a SaaS. It
combines four product surfaces:

- **Video interviews** — an interviewer and a candidate join a live audio/video
  call (WebRTC via Stream.io).
- **A shared code editor** — both parties edit the same buffer in real time, see
  each other's cursors and selections, and run the code against real language
  runtimes.
- **Subscriptions** — free / pro / enterprise plans via Razorpay, with per-plan
  usage limits and a billing lifecycle.
- **Analytics, presence, notifications, achievements** — the surrounding SaaS
  "platform" features.

**Two roles** drive the UX: `interviewer` and `candidate`. An interviewer
schedules an interview (which creates a Stream video call and, on demand, a Convex
code session), both parties join, they collaborate, the interviewer scores the
candidate and leaves feedback.

**Core architectural idea:** it is a **serverless / Backend-as-a-Service (BaaS)
composition**. There is no self-hosted application server or database. The Next.js
app is the UI shell; all backend logic lives in **Convex functions**; and four
managed services each own one specialized concern (Clerk = identity, Stream =
video, Razorpay = billing, Piston = code execution). A thin set of Next.js API
routes exist only to hold server-side secrets and to receive external webhooks.

---

## 2. The technology stack — what & why

| Layer | Technology | Version | Why this choice (reasoning) |
|---|---|---|---|
| Framework | **Next.js (App Router)** | 15.2.0 | One framework for UI + server API routes + edge middleware; React Server Components; route groups for organization; the middleware runs Clerk auth at the edge. |
| UI runtime | **React** | 19.0.0 | Component model; concurrent features; every page here is a client component subscribing to live data. |
| Language | **TypeScript** | ^5 | End-to-end type safety, amplified by Convex's generated types (`Doc`, `Id`, `api`). |
| Database + backend | **Convex** | ^1.21.0 | Reactive document DB + serverless functions + generated types. Live queries over WebSocket give real-time collaboration/presence with **zero socket code**. This is the load-bearing choice. |
| Auth | **Clerk** (`@clerk/nextjs`) | ^6.12.1 | Managed authentication (sign-in/up, sessions, JWTs, user webhooks). Bridges into Convex as a verifiable identity. |
| Video / audio | **Stream.io** (`@stream-io/video-react-sdk`, `@stream-io/node-sdk`) | ^1.12.4 / ^0.4.16 | Managed WebRTC; token-based auth keeps the API secret server-side. |
| Payments | **Razorpay** (`razorpay`) | ^2.9.8 | Subscriptions, embedded Checkout modal, signed webhooks. India-focused gateway — chosen because Stripe's standard onboarding isn't available to individual developers there. |
| Code execution | **Piston** (`emkc.org` public API) | n/a | Free multi-language sandbox — untrusted user code runs **off-platform**, never on our infra. |
| Editor | **Monaco** (`@monaco-editor/react`, `monaco-editor`) | ^4.7.0 / ^0.52.2 | The VS Code editor engine; its `deltaDecorations` API paints remote collaborators' cursors. |
| Styling | **Tailwind CSS v4** + **Radix UI** + **shadcn/ui** | ^4 | Radix = accessible unstyled primitives; Tailwind = utility CSS; shadcn = the composed component layer in `components/ui`. |
| Animation / charts | **Framer Motion**, **Recharts** | ^12.23.12 / ^3.1.2 | Motion for micro-interactions; Recharts for the analytics dashboards. |
| Theming | **next-themes** | ^0.4.4 | Class-based light/dark theme (`.dark` on `<html>`). |
| Utilities | `clsx`, `tailwind-merge`, `class-variance-authority`, `date-fns`, `svix`, `react-hot-toast`, `react-resizable-panels`, `react-day-picker`, `lucide-react` | — | Class composition, date math, webhook verification, toasts, split panes, date picker, icons. |

**One-line justification of the whole stack:** every hard problem (auth, video,
payments, safe code execution, real-time sync) is delegated to a service that
solves it well, so the team writes product logic (Convex functions + React UI),
not infrastructure.

---

## 3. Architecture overview

```
┌────────────────────────────────────────────────────────────────────────────┐
│                              BROWSER (React 19)                              │
│   Next.js App Router — every page is a "use client" component                │
│   Monaco editor · Stream video SDK · Framer Motion · Recharts · shadcn/ui    │
└──────┬──────────────────────────┬──────────────────────────┬────────────────┘
       │ useQuery / useMutation    │ fetch()                  │ Stream SDK
       │ useAction                 │                          │ (WebRTC)
       │ (reactive WebSocket)      │                          │
       ▼                           ▼                          ▼
┌────────────────────┐   ┌────────────────────────┐    ┌──────────────┐
│       CONVEX        │   │   NEXT.js API ROUTES   │    │   STREAM.io  │
│  (DB + functions)   │   │  /api/stream-token     │    │  video infra │
│  ─ query   (react.) │   │  /api/razorpay/checkout│    └──────────────┘
│  ─ mutation (txn)   │   │  /api/razorpay/webhook │
│  ─ action  (I/O)    │──▶│  /api/health           │──▶  RAZORPAY (billing)
│  ─ httpAction       │   │  /api/test-stream      │
└─────────┬──────────┘   └────────────────────────┘
          │ action → fetch()
          ▼                         AUTH runs on TWO layers:
┌──────────────────┐                • Clerk middleware.ts   (edge gate)
│  PISTON sandbox  │                • ctx.auth in every fn  (real boundary)
│  (code exec)     │
└──────────────────┘                Clerk → Convex HTTP webhook (/clerk-webhook)
                                     provisions the users table (svix-verified)
```

**Golden rule of where logic lives** — memorize this, it explains the whole
codebase:

- **Convex function** → anything that reads/writes the database in the context of
  a signed-in user (queries, mutations) or needs to call an external service from
  the backend (actions).
- **Next.js API route** → *only* when a third-party **secret** must be held
  server-side (Razorpay key secret, Stream secret) or an **external webhook** is
  received (Razorpay). These are the two things Convex client functions can't do
  safely from the browser.

**Why reactive matters:** the client subscribes to Convex queries over a
WebSocket. Convex tracks exactly which documents (and which index ranges) each
query read; when a mutation changes those documents, Convex re-runs the query and
pushes the new result to every subscribed client. This is the entire transport
for collaborative editing, presence, notifications, and live dashboards — there
is **no hand-written WebSocket/pub-sub code anywhere in the app**.

---

## 4. Project structure

```
convex/                         # BACKEND: schema + serverless functions
  schema.ts                     # 13 tables + indexes — the data-model source of truth
  auth.config.ts                # tells Convex to trust Clerk-issued JWTs (issuer + audience)
  http.ts                       # Clerk → Convex webhook: user.created → users.syncUser
  users.ts                      # user CRUD, getUserByClerkId, roles
  interviews.ts                 # interview scheduling / listing / status
  codeSessions.ts               # collaborative sessions + executeCode (Piston action)
  comments.ts                   # interviewer feedback (rating + text)
  presence.ts                   # who's online / where (heartbeat)
  notifications.ts              # in-app notifications + reminders
  analytics.ts                  # event metrics / dashboards
  subscriptions.ts              # Razorpay-driven plan state + usage limits
  _generated/                   # AUTO-GENERATED types & references (api, dataModel, server)

src/
  middleware.ts                 # Clerk edge auth on every request
  app/                          # Next.js App Router
    layout.tsx                  # root layout: ConvexClerkProvider + Theme + Navbar + SignedIn gate
    page.tsx                    # "/" home (DUPLICATE — see §20)
    globals.css                 # Tailwind v4 + OKLCH theme tokens + custom animations
    (root)/                     # route group (adds NO url segment) — the authenticated app
      layout.tsx                # wraps children in StreamClientProvider
      page.tsx                  # "/" home (the other duplicate)
      code-editor/page.tsx      # "/code-editor" — standalone IDE (demo-heavy)
      meeting/[id]/page.tsx     # "/meeting/:id" — join a call + meeting room
      pricing/page.tsx          # "/pricing" — plans + Razorpay checkout
      recordings/page.tsx       # "/recordings" — Stream call recordings
      schedule/page.tsx         # "/schedule" — schedule + booking tabs
      schedule/InterviewScheduleUI.tsx  # creates Stream call + Convex interview
    (admin)/                    # route group — admin/analytics
      dashboard/page.tsx        # "/dashboard" — interviewer dashboard
      dashboard/analytics/page.tsx      # "/dashboard/analytics" — live metrics
    sign-in/[[...sign-in]]/     # EMPTY dir — no page.tsx (see §20)
    sign-up/[[...sign-up]]/     # EMPTY dir — no page.tsx
    api/                        # server-only routes (hold secrets / receive webhooks)
      health/route.ts
      stream-token/route.ts
      razorpay/checkout/route.ts
      razorpay/webhook/route.ts
      test-stream/route.ts
      create-test-meeting/route.ts
  components/
    providers/                  # ConvexClerkProvider, StreamClientProvider, ThemeProvider
    RealtimeCollaborativeEditor.tsx   # THE real-time editor
    ...                         # ~55 feature + demo components (see §14)
    ui/                         # 22 shadcn/Radix primitives
  hooks/                        # useUserRole, useGetCalls, useGetCallById, useMeetingActions
  actions/stream.actions.ts     # "use server" Stream token fallback
  lib/utils.ts                  # cn() + interview/date helpers
  constants/index.ts            # LANGUAGES, QUICK_ACTIONS, CODING_QUESTIONS, etc.
```

**Route groups explained:** folders wrapped in parentheses — `(root)`, `(admin)`
— are **organizational only**; Next.js never adds them as URL segments. So
`(root)/pricing` → `/pricing` and `(admin)/dashboard` → `/dashboard`. Their
purpose is to let each group have its own `layout.tsx` (e.g. `(root)` wraps its
pages in the Stream video provider, which the sign-in pages must not pay for).

---

## 5. Convex fundamentals (mental model)

Before the schema, understand how Convex works — it explains many design choices.

**Function types.** Convex code defines four kinds of functions:

- **`query`** — a *read-only, reactive* function. It can read the DB via `ctx.db`
  but not write. Every client `useQuery(api.foo.bar)` opens a live subscription;
  the result auto-updates when underlying data changes. Queries are deterministic
  and cannot do I/O (no `fetch`).
- **`mutation`** — a *transactional write*. Runs atomically; can read and write
  `ctx.db`. Also deterministic — **no `fetch`/network**.
- **`action`** — a *non-transactional* function that **can** do external I/O
  (`fetch` to Piston, Razorpay, etc.). Actions have **no direct `ctx.db`**; they must
  delegate DB work to queries/mutations via `ctx.runQuery` / `ctx.runMutation`.
- **`httpAction`** — an action exposed as a raw HTTP endpoint (used for the Clerk
  webhook), registered on an `httpRouter`.

There are also **internal** variants (`internalQuery`, `internalMutation`) that are
callable only from other Convex functions, never from the client. This project uses
`internalMutation` (`_insertExecutionRequest`, `_completeExecution`) and
`internalQuery` (`_getUserByClerkId`) so an action can persist data and resolve
identity without exposing those operations publicly.

**Indexes are mandatory for filtered reads.** Convex has no SQL query planner and
no ad-hoc `WHERE` over unindexed columns. You query a table one of two ways:

1. `ctx.db.query("t").collect()` / `.first()` — reads in insertion (`_creationTime`)
   order. Fine for small/whole-table reads; a full scan otherwise.
2. `ctx.db.query("t").withIndex("indexName", q => q.eq("field", value))` — an
   efficient, bounded lookup **that requires the index to be declared in
   `schema.ts`**.

There is a `.filter()` method, but it does **not** use an index — it post-filters
rows already read, so it still scans. **Reasoning:** this design guarantees every
production query has predictable, bounded cost and can't silently degrade into a
full scan as data grows. It's also why the `users` table carries a *denormalized*
top-level `razorpaySubscriptionId` field — Convex can only index top-level fields, not
one nested inside the `subscription` object.

**Compound indexes** are constrained left-to-right: for `by_read = [userId, read]`
you must equality-match `userId` before you can constrain `read`. Because indexes
are stored sorted by their field tuple, results also come back ordered by those
fields.

**Reactivity + indexes:** Convex tracks which index *ranges* a query read, so a
write touching that range invalidates and re-pushes the query to subscribers. This
is the mechanism behind all live UI.

**System fields.** Convex adds two fields to every document automatically (not
declared in `schema.ts`):

- `_id: Id<"table">` — the auto-generated, table-typed primary key.
- `_creationTime: number` — immutable insert timestamp (ms). This is why several
  tables *also* carry their own `createdAt` / `timestamp` / `lastModified` — those
  are app-controlled and semantically distinct (backfillable, editable, or meaning
  "last edited" rather than "created").

**The `_generated/` folder** (produced by `npx convex dev` / codegen, never
hand-edited):

- `api.d.ts` / `api.js` — the typed function-reference tree. `api` (public) and
  `internal` mirror the file layout (`api.users.getUserByClerkId`), each leaf typed
  to that function's args and return. This is what makes `useQuery(api.x.y)` and
  `ctx.runMutation(internal.x.y)` fully type-checked.
- `dataModel.d.ts` — types derived from `schema.ts`: `Doc<"table">` (full document
  shape incl. system fields) and `Id<"table">` (branded id type). Type-only.
- `server.d.ts` / `server.js` — the project-specialized function builders (`query`,
  `mutation`, `action`, `internalMutation`, …) and context types (`QueryCtx`,
  `MutationCtx`, `ActionCtx`) with `ctx.db` typed to the real tables/indexes.

---

## 6. The data layer — schema, every table

Source: `convex/schema.ts` (165 lines). `defineSchema({...})` wraps `defineTable({...})`
per table. Every field's exact validator is given below, plus every index and the
access pattern it serves.

> Notation: "required" = plain validator; "optional" = wrapped in `v.optional(...)`.
> All tables also implicitly have `_id` and `_creationTime` (see §5).

### 6.1 `users` (schema.ts:4–21)
The application user, mirroring the Clerk identity.

| Field | Validator | Notes |
|---|---|---|
| `name` | `v.string()` | required |
| `email` | `v.string()` | required |
| `image` | `v.optional(v.string())` | avatar URL |
| `role` | `v.union(v.literal("candidate"), v.literal("interviewer"))` | the role enum driving UX |
| `clerkId` | `v.string()` | Clerk auth subject id — the join key to Clerk |
| `subscription` | `v.optional(v.object({...}))` | nested: `plan` (free/pro/enterprise union), `status` (active/canceled/past_due union), `currentPeriodEnd?`, `razorpayCustomerId?`, `razorpaySubscriptionId?` |
| `teamId` | `v.optional(v.id("teams"))` | FK to `teams` |
| `lastActive` | `v.optional(v.number())` | heartbeat |
| `onlineStatus` | `v.optional(v.union(v.literal("online"), v.literal("away"), v.literal("offline")))` | presence |
| `razorpaySubscriptionId` | `v.optional(v.string())` | **denormalized top-level copy** of the nested id, purely so it can be indexed |

**Indexes:** `by_clerk_id: [clerkId]` (the auth→user bridge on every request),
`by_team: [teamId]` (list a team's users), `by_razorpay_subscription:
[razorpaySubscriptionId]` (Razorpay webhook → owning user). The top-level
`razorpaySubscriptionId` (duplicated from `subscription.razorpaySubscriptionId`) exists
*only* because Convex can't index a field nested inside an object.

### 6.2 `teams` (schema.ts:23–34)
| Field | Validator |
|---|---|
| `name` | `v.string()` |
| `ownerId` | `v.id("users")` |
| `members` | `v.array(v.id("users"))` — embedded roster |
| `plan` | `v.union(v.literal("starter"), v.literal("professional"), v.literal("enterprise"))` — note: **different vocabulary** than `users.subscription.plan` |
| `settings` | `v.object({ allowGuestAccess: v.boolean(), requireTwoFactor: v.boolean(), dataRetentionDays: v.number() })` |
| `createdAt` | `v.number()` |

**Index:** `by_owner: [ownerId]`. **Denormalization note:** `members` is an embedded
array, so "who is on this team" is one cheap read, but the reverse ("which teams is
user X on") can't be indexed on the array — that direction is served instead by
`users.teamId` + `by_team`.

### 6.3 `interviews` (schema.ts:36–50)
| Field | Validator | Notes |
|---|---|---|
| `title` | `v.string()` | |
| `description` | `v.optional(v.string())` | |
| `startTime` | `v.number()` | |
| `endTime` | `v.optional(v.number())` | set when completed |
| `status` | `v.string()` | **free-form string, not a union** (unconstrained lifecycle) |
| `streamCallId` | `v.string()` | the Stream video call id |
| `candidateId` | `v.string()` | **a Clerk id string, NOT `v.id("users")`** |
| `interviewerIds` | `v.array(v.string())` | Clerk id strings |
| `codeSessionId` | `v.optional(v.id("codeSessions"))` | back-link to the code session |
| `score` | `v.optional(v.number())` | |
| `feedback` | `v.optional(v.string())` | |
| `recordingUrl` | `v.optional(v.string())` | |
| `tags` | `v.optional(v.array(v.string()))` | |

**Indexes:** `by_candidate_id: [candidateId]` (candidate's interviews),
`by_stream_call_id: [streamCallId]` (resolve interview from a call link),
`by_code_session: [codeSessionId]`. **Design note:** user references here are Clerk
id *strings*, not Convex FKs — so they can't use `v.id` typing or FK-style joins.
This is a deliberate (if inconsistent) choice for externally-facing tables.

### 6.4 `codeSessions` (schema.ts:52–76)
The live shared editor document — the heart of collaboration.

| Field | Validator | Notes |
|---|---|---|
| `interviewId` | `v.optional(v.id("interviews"))` | a session can be standalone |
| `language` | `v.string()` | |
| `code` | `v.string()` | **the entire current source buffer, stored inline** |
| `participants` | `v.array(v.object({ userId: v.id("users"), cursorPosition?: {line,column}, selection?: {start:{line,column}, end:{line,column}}, color: v.string() }))` | **embedded live collaboration state** |
| `version` | `v.number()` | optimistic-concurrency counter |
| `lastModified` | `v.number()` | |
| `executionHistory` | `v.optional(v.array(v.object({ timestamp, output, error?, executionTime })))` | embedded run history (bounded to last 10 — see §10) |

**Index:** `by_interview: [interviewId]`. **Denormalization reasoning (important):**
cursors/selections/colors live *inside* the session doc rather than a separate
table. Upside — a single reactive subscription to the session delivers every
collaborator's cursor atomically, which is exactly what Convex reactivity is good
at. Downside — every cursor move rewrites the whole session document, and the
participant list can't be queried independently. `executionHistory` embedded has
the same trade-off and overlaps with the normalized `executionRequests` table —
run data is stored redundantly.

### 6.5 `presence` (schema.ts:78–88)
| Field | Validator |
|---|---|
| `userId` | `v.id("users")` |
| `sessionId` | `v.string()` — a client/browser session token (not an `v.id`) |
| `location` | `v.string()` — current route/page |
| `lastSeen` | `v.number()` — heartbeat timestamp |
| `deviceInfo` | `v.optional(v.object({ browser, os, device }))` |

**Indexes:** `by_user: [userId]`, `by_session: [sessionId]` (upsert by client token).

### 6.6 `notifications` (schema.ts:90–105)
| Field | Validator |
|---|---|
| `userId` | `v.id("users")` |
| `type` | `v.union` of 6 literals: `interview_scheduled`, `interview_reminder`, `code_review`, `team_invite`, `system_update`, `achievement_unlocked` |
| `title` | `v.string()` |
| `message` | `v.string()` |
| `read` | `v.boolean()` |
| `actionUrl` | `v.optional(v.string())` |
| `createdAt` | `v.number()` |

**Indexes:** `by_user: [userId]`, `by_read: [userId, read]` (compound — unread badge
via `userId == X AND read == false` in one indexed scan; field order matters).

### 6.7 `codeSnapshots` (schema.ts:107–113)
Normalized code history (vs. the embedded `executionHistory`).

| Field | Validator |
|---|---|
| `sessionId` | `v.id("codeSessions")` |
| `code` | `v.string()` |
| `timestamp` | `v.number()` |
| `authorId` | `v.id("users")` |
| `changeDescription` | `v.optional(v.string())` |

**Index:** `by_session: [sessionId]`. Snapshots are separate rows so history can grow
without bloating the session doc.

### 6.8 `analytics` (schema.ts:115–122)
| Field | Validator | Notes |
|---|---|---|
| `userId` | `v.optional(v.id("users"))` | anonymous events allowed |
| `teamId` | `v.optional(v.id("teams"))` | |
| `event` | `v.string()` | event name |
| `properties` | `v.optional(v.any())` | **the only `v.any()` in the schema** — arbitrary JSON payload |
| `timestamp` | `v.number()` | |
| `sessionId` | `v.optional(v.string())` | |

**Indexes:** `by_user: [userId]`, `by_team: [teamId]`, `by_event: [event]`.

### 6.9 `aiSuggestions` (schema.ts:124–131)
`sessionId: v.id("codeSessions")`, `suggestion: v.string()`, `context: v.string()`,
`accepted: v.optional(v.boolean())`, `timestamp: v.number()`, `confidence:
v.number()`. **Index:** `by_session`. (Schema exists; no backend function writes it —
the AI components are mock, see §14.)

### 6.10 `achievements` (schema.ts:133–141)
`userId: v.id("users")`, `type: v.string()`, `name: v.string()`, `description:
v.string()`, `unlockedAt: v.number()`, `progress?: v.number()`, `maxProgress?:
v.number()`. **Index:** `by_user`.

### 6.11 `comments` (schema.ts:143–151)
Interviewer feedback anchored to an interview (optionally to a line of code).

| Field | Validator |
|---|---|
| `content` | `v.string()` |
| `rating` | `v.number()` |
| `interviewerId` | `v.string()` — Clerk id string |
| `interviewId` | `v.id("interviews")` |
| `lineNumber` | `v.optional(v.number())` |
| `codeSnippet` | `v.optional(v.string())` |
| `timestamp` | `v.number()` |

**Index:** `by_interview_id: [interviewId]`.

### 6.12 `executionRequests` (schema.ts:153–164)
One code-run request + its result (normalized; also drives execution analytics).

| Field | Validator |
|---|---|
| `sessionId` | `v.id("codeSessions")` |
| `code` | `v.string()` |
| `language` | `v.string()` |
| `status` | `v.union(v.literal("pending"), v.literal("running"), v.literal("completed"), v.literal("failed"))` |
| `output` | `v.optional(v.string())` |
| `error` | `v.optional(v.string())` |
| `executionTime` | `v.optional(v.number())` |
| `memoryUsed` | `v.optional(v.number())` |
| `userId` | `v.optional(v.id("users"))` |
| `timestamp` | `v.number()` |

**Indexes:** `by_session`, `by_status: [status]` (a worker could drain
pending/running jobs), `by_user_timestamp: [userId, timestamp]` (compound — a user's
runs ranged by time, used for monthly usage counting).

### 6.13 Cross-cutting schema observations
- **FK typing is intentionally inconsistent:** user references are `v.id("users")`
  in Convex-internal tables (`teams`, `presence`, `codeSessions.participants`,
  `notifications`, …) but Clerk id **strings** in interview-facing tables
  (`interviews.candidateId`, `interviews.interviewerIds`, `comments.interviewerId`).
  The string refs are not integrity-enforced FKs.
- **Enum vocabularies differ** for similar concepts: `users.subscription.plan` =
  free/pro/enterprise vs. `teams.plan` = starter/professional/enterprise;
  `interviews.status` is a free string vs. `executionRequests.status` is a strict
  union.
- **Only `analytics.properties` opts out of validation** (`v.any()`); everything else
  is fully typed.

---

## 7. Backend functions — every Convex function

This section documents every exported function. A recurring **auth pattern** worth
naming up front:

- **Mutating/ownership operations throw** on missing identity (`throw new
  Error("Not authenticated")`).
- **Read-your-own/list operations return safe empties** (`null` / `[]` / `0`) when
  unauthenticated, so the UI degrades gracefully.
- **Webhook-invoked functions have NO auth check by design** — they're called
  server-to-server by trusted callers (Razorpay/Clerk webhooks), which authenticate
  via signatures, not Clerk sessions. These include `users.syncUser`, all
  `subscriptions.*` writers, `notifications.createNotification/sendBulkNotifications`,
  `presence.cleanupInactivePresence`, and `notifications.scheduleInterviewReminders`.

Throughout, `identity.subject` (from `ctx.auth.getUserIdentity()`) **is the Clerk
user id** (`clerkId`), because `auth.config.ts` wires Convex identity to Clerk JWTs.

### 7.1 `convex/users.ts`

- **`syncUser` — mutation** (users.ts:3–22). Args `{name, email, clerkId, image?}`.
  Idempotent upsert: looks up by `by_clerk_id`; if the user exists, returns early
  (no-op) — this idempotency is what makes duplicate Clerk webhook deliveries safe.
  Otherwise inserts a new user with `role: "candidate"`. **No auth check** (called by
  the trusted Clerk webhook).
- **`getUsers` — query** (users.ts:24–32). Throws `"User is not authenticated"` if
  unauthenticated; else full-table `.collect()`. No role gate.
- **`getUserByClerkId` — query** (users.ts:34–40). Args `{clerkId}`. `by_clerk_id`
  `.first()`. **No auth** — public lookup (used by `useUserRole`).
- **`_getUserByClerkId` — internalQuery** (users.ts:42–47). Same lookup but
  internal-only; used by the `executeCode` action to resolve a Convex user `_id`
  from the Clerk subject (actions have no `ctx.db`).
- **`getCurrentUser` — query** (users.ts:49–57). Returns the current user or `null`
  (non-throwing) via `by_clerk_id` `.unique()`.
- **`getAllUsers` — query** (users.ts:59–67). Throws if unauthenticated; else full
  `.collect()`. Functionally a duplicate of `getUsers`. **No admin gate — any
  authenticated user can read the entire user table** (a mild information-exposure
  smell).

**Roles:** users are created as `candidate` (both here and in `presence.updatePresence`).
There is **no mutation to promote a user to interviewer/admin** — role must be set
out-of-band (e.g. directly in the Convex dashboard).

### 7.2 `convex/interviews.ts`

- **`getAllInterviews` — query** (interviews.ts:4–12). Throws `"Unauthorized"` if
  unauthenticated; else full `.collect()`.
- **`getMyInterviews` — query** (interviews.ts:13–22). Returns `[]` if
  unauthenticated; else `by_candidate_id` on `identity.subject` `.collect()` (the
  candidate's interviews).
- **`getInterviewByStreamCallId` — query** (interviews.ts:23–28). Args
  `{streamCallId}`. `by_stream_call_id` `.first()`. No auth.
- **`createInterview` — mutation** (interviews.ts:29–47). Args include title,
  startTime, status, streamCallId, candidateId, interviewerIds. Throws
  `"Unauthorized"` if unauthenticated; inserts the interview. **Does not verify the
  caller is among the interviewers.**
- **`updateInterviewStatus` — mutation** (interviews.ts:48–70). Args `{id, status}`.
  Throws if unauthenticated; throws `"Interview not found"` if missing.
  **Authorization: computes `isParticipant`** = caller is the candidate OR is in
  `interviewerIds`; if not → throws `"Forbidden"`. Patches status, and when status
  is `"completed"` also sets `endTime: Date.now()`. This is one of the few functions
  with genuine per-record authorization.

### 7.3 `convex/codeSessions.ts` (the collaboration + execution core)

- **`createSession` — mutation** (6–43). Args `{interviewId?, language, initialCode}`.
  Auth required. Resolves the user, inserts a `codeSessions` doc seeded with the
  creator as the sole participant (`cursorPosition {0,0}`, generated `color`),
  `version: 1`, empty `executionHistory`. If an `interviewId` is given, back-links it
  via `patch(interviewId, {codeSessionId})`.
- **`updateCode` — mutation** (45–115). Args `{sessionId, code, cursorPosition?,
  selection?}`. Auth required; resolves user; loads session. Updates the caller's
  participant entry (or appends one if absent), then patches `code`, `participants`,
  `version + 1`, `lastModified`. **Snapshot throttling (96–111):** inserts a
  `codeSnapshots` row only if none exists or the last is older than **30 000 ms** —
  bounding snapshot growth. Returns `{success, version: version+1}`.
- **`getSession` — query** (117–135). Loads the session and enriches each participant
  with `{user: {name,email,image} | null}`. No auth. This is the reactive query the
  editor subscribes to.
- **`joinSession` — mutation** (137–169). Idempotently appends the caller to
  `participants` (with a color) if not already present.
- **`leaveSession` — mutation** (171–192). Removes the caller from `participants`.
- **`_insertExecutionRequest` — internalMutation** (195–212). Inserts an
  `executionRequests` row with `status: "pending"`. Transactional write invoked only
  by the `executeCode` action.
- **`_completeExecution` — internalMutation** (215–246). Patches the request with
  final `status/output/error/executionTime`, then appends to the session's embedded
  `executionHistory` **sliced to the last 10 entries** (`.slice(-10)`) — bounded
  history.
- **`PISTON_LANGUAGE_MAP` — const** (248–259). Maps editor languages → Piston
  `{language, version: "*", fileName}`: javascript→`main.js`, typescript→`main.ts`,
  python→`main.py`, java→`Main.java`, cpp→`c++`/`main.cpp`, c→`main.c`, go→`main.go`,
  rust→`main.rs`, ruby→`main.rb`, php→`main.php`. All versions pinned to `"*"` (latest
  on Piston).
- **`executeCode` — action** (261–348). **The canonical "action orchestrates,
  internal mutations persist" example** — see §10 for the full walkthrough. Summary:
  resolves optional identity via `internal.users._getUserByClerkId`; inserts a pending
  request via `_insertExecutionRequest`; `fetch`es Piston; computes status/output/error
  from `run.code`/`run.stdout`/`run.stderr`; persists via `_completeExecution`; returns
  the result. Wrapped in try/catch so network/parse failures still record a `failed`
  request. **Why an action:** queries/mutations run in a deterministic sandbox with no
  network; only actions can `fetch`.
- **`getExecutionStatus` — query** (350–355). `ctx.db.get(executionId)`. Used to
  poll/subscribe a run's status.
- **`getSessionHistory` — query** (357–379). `codeSnapshots` `by_session`
  `.order("desc").take(limit||50)`, each enriched with author info.
- **`generateUserColor` — helper** (381–389). Deterministic color from a 12-color
  palette: hashes the `userId` string (a `hash*31`-style fold) and indexes the
  palette. **Same user → same cursor color** across sessions.

### 7.4 `convex/comments.ts`
- **`addComment` — mutation** (5–26). Args `{interviewId, content, rating}`. Throws
  `"Unauthorized"` if unauthenticated; inserts with `interviewerId: identity.subject`,
  `timestamp: Date.now()`, and explicit `lineNumber/codeSnippet: undefined` (the
  schema supports line-anchored comments but this mutation doesn't populate them).
- **`getComments` — query** (27–33). `by_interview_id` `.collect()`. No auth.

### 7.5 `convex/presence.ts`
- **`updatePresence` — mutation** (5–62). Args `{location, sessionId}`. Returns
  `{success:false, error}` (non-throwing) if unauthenticated. **Auto-creates the user
  (20–33)** if none exists for the Clerk subject (role `candidate`, `onlineStatus:
  online`), then upserts a `presence` row (by `by_user`), and marks the user online.
- **`getActiveUsers` — query** (64–98). Args `{location?}`. **Full-scans the `presence`
  table** and filters in JS by `lastSeen > 5 min ago` and optional location, then
  resolves each user. No auth. (Full scan, not index-optimized — acceptable at small
  scale.)
- **`setUserOffline` — mutation** (100–131). Deletes the presence row for a session
  (`by_session`) and marks the user offline.
- **`getPresenceBySession` — query** (133–145). `by_session` `.collect()`.
- **`cleanupInactivePresence` — mutation** (147–170). Full-scans presence, deletes
  rows older than 10 min and marks those users offline. **No auth — a
  maintenance/cron-style function** (but nothing schedules it; see §20).

### 7.6 `convex/notifications.ts`
- **`createNotification` — mutation** (5–33). Inserts a notification (`read:false`).
  No auth (trusts caller-supplied `userId`).
- **`getMyNotifications` — query** (35–65). Args `{limit?, unreadOnly?}`. Returns `[]`
  if unauthenticated. Uses `by_read` (unread) or `by_user`, `.order("desc").take(limit||50)`.
- **`markAsRead` — mutation** (67–93). Auth + **ownership check** (`notification.userId
  === user._id`, else throws `"Unauthorized"`). Patches `read:true`.
- **`markAllAsRead` — mutation** (95–120). Marks all the caller's unread as read.
- **`deleteNotification` — mutation** (122–146). Auth + same ownership check; deletes.
- **`getUnreadCount` — query** (148–169). Returns unread `.length` (0 if
  unauthenticated).
- **`sendBulkNotifications` — mutation** (171–203). Inserts one per `userId`. No auth.
- **`scheduleInterviewReminders` — mutation** (205–263). For offsets `[60, 15, 5]`
  minutes before `startTime`, inserts `interview_reminder` notifications with a future
  `createdAt` (used as a display time), plus `interview_scheduled` notifications to each
  interviewer. **Important:** this uses DB rows with future timestamps — it is **not**
  `ctx.scheduler` and does not actually fire delayed jobs. No true scheduling exists in
  the codebase.

### 7.7 `convex/analytics.ts`
- **`trackEvent` — mutation** (5–40). Inserts an `analytics` row; associates
  `userId/teamId` if authenticated (optional; anonymous allowed).
- **`getEventMetrics` — query** (42–86). Args `{event?, timeRange?, limit?}`. Uses
  `by_event` when `event` given; builds per-event counts and per-hour-of-day buckets.
  (This is the query `LiveActivityFeed` subscribes to.)
- **`getUserMetrics` — query** (88–129). Uniques (users/sessions), per-type counts, avg
  events/user. Full `.collect()`.
- **`getTeamMetrics` — query** (131–184). Per-member and per-day activity for a team.
- **`getCodeExecutionMetrics` — query** (186–229). Aggregates `executionRequests`:
  success rate, avg time, per-language stats.
- **`getInterviewMetrics` — query** (231–272). Status counts, daily buckets, avg
  duration/score, completion rate, upcoming count.
- **`getRealtimeMetrics` — query** (274–315). Active users/sessions in the last 5 min,
  location breakdown, a `peakTime` boolean, `systemLoad` buckets.

> Note: these analytics handlers had closure-narrowing and query-reassignment type
> errors that were fixed earlier in this project's history — the handlers now
> destructure `args` into `const` locals and build the query conditionally so
> `withIndex`/`.filter` callbacks type-check.

### 7.8 `convex/subscriptions.ts` (the Razorpay plan state machine)

- **`getMySubscription` — query** (5–18). Returns `user.subscription` or a default
  `{plan:"free", status:"active", currentPeriodEnd:null}`.
- **`updateSubscription` — mutation** (20–71). The **upgrade entry point** (called by
  the webhook on `subscription.activated`/`subscription.charged`). Args keyed by
  `userId` (a clerkId). Sets the top-level `razorpaySubscriptionId` (the indexed field)
  and a full `subscription` object (defaulting `currentPeriodEnd` to now + 30 days if
  Razorpay didn't supply one). Fires a `system_update` notification +
  `subscription_upgraded` analytics event; unlocks premium achievements for
  pro/enterprise. No auth.
- **`updateSubscriptionStatus` — mutation** (73–112). Renewal/status transitions
  (webhook `subscription.pending`/`subscription.halted`, mapped to `"past_due"`).
  **O(1) lookup via `by_razorpay_subscription`.** Spreads the existing subscription,
  overriding `status` + `currentPeriodEnd` (preserving plan/customer ids). On
  `canceled`, fires a notification.
- **`cancelSubscription` — mutation** (114–157). Full downgrade to free (webhook
  `subscription.cancelled`/`subscription.completed`). Clears the top-level
  `razorpaySubscriptionId` and resets `subscription` to free, **keeping the
  `razorpayCustomerId`** for future re-subscribe. Fires notification +
  `subscription_canceled` analytics.
- **`handlePaymentFailed` — mutation** (159–180). Dunning notice only — inserts a
  "Payment Failed" notification; does not change plan/status (Razorpay drives that via
  other events).
- **`checkSubscriptionLimits` — query** (182–213). Returns `{plan, limits, usage,
  isAtLimit}`. **Limit table:** free = 3 interviews / 50 executions / 1 GB / 1 member;
  pro = 50 / 1000 / 10 GB / 5; enterprise = unlimited (`-1`) / 100 GB / unlimited.
  `isAtLimit.{interviews,executions}` = `limit !== -1 && usage >= limit`. **This query
  is only ever *read* (by the pricing page usage bars); no backend function enforces it
  — see §20.**
- **`calculateCurrentUsage` — helper** (215–236). Monthly interview count
  (`by_candidate_id`) and execution count (compound `by_user_timestamp` with a
  `timestamp >= startOfMonth` range); `storage: 0` (stub). *(Note: interviews are
  counted by `userId` here but `by_candidate_id` stores Clerk strings elsewhere — a
  latent mismatch that can under-count.)*
- **`unlockPremiumAchievements` — helper** (238–271). Idempotently grants "Pro Member"
  and "Power User" achievements + notifications.
- **`getSubscriptionStats` — query** (273–297). MRR/ARR dashboard. **The only
  auth-gated function in the file** (throws if unauthenticated, though no admin gate).
  Computes MRR from a **hardcoded price table** `{free:0, pro:49, enterprise:299}` ×
  user counts — a vanity metric, not real Razorpay revenue.

**The plan state machine:** `updateSubscription` (subscription activated/charged →
active) → `updateSubscriptionStatus` (pending/halted → past_due) →
`handlePaymentFailed` (dunning notice) → `cancelSubscription` (revert to free, keep
customer id). All are webhook-driven and keyed by `by_razorpay_subscription` except
`updateSubscription` (keyed by clerkId, read from the subscription's `notes` field,
since at checkout time that's the only identifier available).

### 7.9 `convex/http.ts` (the Clerk → Convex webhook)
- **`/clerk-webhook` — httpAction POST** (9–67), registered on an `httpRouter`
  (default-exported at line 68). **Why httpAction:** it's an inbound raw-HTTP endpoint
  from Clerk. Steps: reads `CLERK_WEBHOOK_SECRET` (throws if missing); requires the
  three `svix-*` headers (400 if absent); **verifies the signature with `svix`'s
  `Webhook.verify`** (400 on failure). On `user.created`, extracts id/email/name/image
  and calls `ctx.runMutation(api.users.syncUser, {...})` (500 on error). Returns 200 for
  all handled/ignored events. Only `user.created` is handled; `syncUser`'s idempotency
  makes retries safe.

---

## 8. Authentication & authorization

Auth is the most important integration to understand — it's enforced at **two
independent layers**, and Clerk and Convex must be wired to trust each other.

### 8.1 Layer 1 — Clerk edge middleware (`src/middleware.ts`)

```ts
const isPublicRoute = createRouteMatcher([
  '/sign-in(.*)', '/sign-up(.*)', '/api/webhooks(.*)', '/api/health',
]);
export default clerkMiddleware(async (auth, req) => {
  if (isDevelopment && SKIP_AUTH) return;      // dev bypass
  if (!isPublicRoute(req)) await auth.protect(); // gate everything else
});
export const config = { matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)'] };
```

- **`createRouteMatcher`** compiles the array into a predicate. `(.*)` makes each a
  prefix match, so `/sign-in/factor-one`, `/sign-in/sso-callback`, etc. are all public.
  Webhook endpoints are public because they authenticate via signatures, not Clerk
  sessions; `/api/health` is an open liveness probe.
- **Dev bypass:** `if (isDevelopment && SKIP_AUTH) return;` skips `auth.protect()`
  entirely. The **double guard** (`NODE_ENV === 'development'` AND `SKIP_AUTH ===
  'true'`) is deliberate defense: even if `SKIP_AUTH=true` leaked into production,
  `NODE_ENV` wouldn't be `development`, so auth stays enforced.
- **`auth.protect()`** redirects/blocks unauthenticated requests to non-public routes.
- **The `config.matcher` regex** decides which paths run middleware at all:
  - `'/((?!.*\\..*|_next).*)'` — a catch-all with a **negative lookahead**
    `(?!.*\\..*|_next)`: the path must NOT contain a **dot** (`.*\\..*` excludes static
    files like `.js/.css/.png/.woff`) and must NOT be `_next` (Next internals). Net:
    middleware runs on real page routes, skips assets.
  - `'/'` — explicitly includes the bare root.
  - `'/(api|trpc)(.*)'` — explicitly includes all API routes so `auth.protect()`
    covers them (except those whitelisted above).

**Resolved bug (see §20):** the public list previously allowed `/api/webhooks(.*)`
while the actual billing webhook route was `/api/stripe/webhook` — those didn't
match, so in production Clerk would have blocked the callbacks and subscriptions
would never have activated. The migration to Razorpay fixed this alongside the
provider swap: the public list now carries the literal exact path
`/api/razorpay/webhook`, matching the route it protects.

### 8.2 Layer 2 — the Clerk JWT → Convex bridge

**Client side** (`providers/ConvexClerkProvider.tsx`):
```tsx
<ClerkProvider publishableKey={...}>
  <ConvexProviderWithClerk client={convex} useAuth={useAuth}>{children}</ConvexProviderWithClerk>
</ClerkProvider>
```
`ConvexProviderWithClerk` (from `convex/react-clerk`) is handed Clerk's `useAuth`
hook. Internally it calls `getToken({ template: "convex" })` to mint a Clerk JWT from
the **"convex" JWT template** configured in the Clerk dashboard, and attaches that JWT
to every Convex request (WebSocket + HTTP). It refreshes the token automatically on
session change. **This is why `ClerkProvider` must wrap `ConvexProviderWithClerk`** —
the Convex provider literally calls a Clerk hook, which only works inside Clerk's
context.

**Server side** (`convex/auth.config.ts`):
```ts
export default { providers: [{ domain: "https://feasible-raven-21.clerk.accounts.dev", applicationID: "convex" }] };
```
- `domain` = the Clerk instance issuer. Convex fetches its public keys
  (`<domain>/.well-known/jwks.json`) to **cryptographically verify the JWT signature**
  and check the `iss` claim. Convex never sees Clerk's secret — it validates the
  signature against Clerk's published keys.
- `applicationID: "convex"` must equal the JWT's `aud` (audience) claim, set by the
  Clerk "convex" template. Convex rejects any token whose audience doesn't match —
  preventing a token minted for another audience from being replayed here.
- **Why Convex needs this:** Convex functions run on Convex's servers, which have no
  Clerk session. The only trust anchor is the signed JWT; `auth.config.ts` supplies the
  (issuer, audience) pair needed to locate the signing keys and confirm intent. Without
  it, `ctx.auth.getUserIdentity()` returns null and all authenticated functions fail.
- These values are **hardcoded to the dev instance** (`feasible-raven-21...`) — they
  must stay in sync with the Clerk template name and publishable key.

### 8.3 Layer 2b — the `<SignedIn>` gate (`src/app/layout.tsx`)
```tsx
<SignedIn><Navbar/><main>{children}</main></SignedIn>
<SignedOut><RedirectToSignIn/></SignedOut>
```
A **second, client-side** auth layer: `<SignedIn>` renders the app shell only for
authenticated sessions; `<SignedOut>` client-redirects to Clerk sign-in. This ensures
that even during client navigation/hydration (or if middleware is bypassed via
`SKIP_AUTH`), no authenticated UI is shown to a signed-out user.

### 8.4 Where authorization actually happens
The middleware/`SignedIn` gates only check *authentication* (are you logged in?).
**Authorization** (are you allowed to do *this*?) lives in the data layer:
- **Every mutation re-checks `ctx.auth.getUserIdentity()`** and resolves the user via
  `by_clerk_id`. Even if the edge were bypassed, the DB layer rejects unauthenticated
  calls.
- **Per-record ownership checks** exist in `updateInterviewStatus` (must be a
  participant), `notifications.markAsRead/deleteNotification` (must own the
  notification).
- **Gaps:** `getAllUsers`/`getUsers` expose the whole user table to any authenticated
  user; `createInterview` doesn't verify the caller is an interviewer; the many
  webhook-invoked functions have no auth by design.

### 8.5 Provider nesting order (and why it matters)
Effective chain for a `(root)` page:
```
ClerkProvider → ConvexProviderWithClerk → ThemeProvider → SignedIn → Navbar/main → StreamClientProvider → page
```
- **ClerkProvider outermost** — everything below needs auth context.
- **ConvexProviderWithClerk next** — needs Clerk's `useAuth` above it; provides the
  Convex client to all descendants (including `Navbar`, which runs a Convex query via
  `useUserRole`).
- **ThemeProvider** wraps the visible tree so the `.dark`/`.light` class on `<html>`
  applies everywhere. `<html suppressHydrationWarning>` is required because next-themes
  mutates the class before React hydrates (otherwise a hydration mismatch warning).
- **SignedIn** below auth+theme but above content.
- **StreamClientProvider innermost, and scoped to the `(root)` group** (in
  `(root)/layout.tsx`) — it calls Clerk `useUser()` for the video identity, so it needs
  the authenticated user; scoping it to `(root)` avoids initializing a video client on
  sign-in/sign-up pages.
- **`Toaster`** (react-hot-toast) is a context-free leaf, placed outside `SignedIn` so
  toasts fire regardless of auth state.

> Detail: `layout.tsx` imports `ThemeProvider` **directly from `next-themes`**, not from
> the local `providers/ThemeProvider.tsx` wrapper (which is therefore unused by the root
> layout).

---

## 9. Deep dive: real-time collaborative editing

File: `src/components/RealtimeCollaborativeEditor.tsx` — the single most important
component. It demonstrates the whole reactivity model.

**Props:** `sessionId?`, `interviewId?`, `language = "javascript"`, `initialCode`,
`onSessionCreated?`.

**Hooks wired:** Clerk `useUser()`; Convex mutations `createSession`, `updateCode`,
`joinSession`, `leaveSession`; Convex action `executeCode`; Convex queries `getSession`
(live) and `getSessionHistory`.

### 9.1 How sync works (step by step)
1. **Subscribe:** `session = useQuery(api.codeSessions.getSession, sessionId ?
   {sessionId} : "skip")`. Convex pushes a fresh `session` object (code, version,
   enriched participants) whenever anyone mutates the doc. (`"skip"` is Convex's idiom
   for "don't run this query yet".)
2. **Local edit → mutation:** Monaco's `onChange` → `handleCodeChange` sets local `code`
   then calls `updateCode({sessionId, code})`, and on resolve bumps a local
   `localVersion` counter. **There is no debounce — a mutation fires on every
   keystroke.**
3. **Remote edit → reconcile:** an effect watches `session` and overwrites the local
   buffer **only when `session.code !== code && session.version > localVersion`**. The
   version guard prevents an echo of the user's own just-sent edit (whose version they've
   already counted) from clobbering their cursor. This is **naive last-write-wins** —
   there is no OT/CRDT; concurrent edits race and the higher server `version` wins
   wholesale.
4. **Cursor/selection broadcast:** on editor mount, `onDidChangeCursorPosition` →
   `updateCode({..., cursorPosition})` and `onDidChangeCursorSelection` →
   `updateCode({..., selection})` (only when the selection is non-empty). Monaco is
   1-based; positions are converted to 0-based for storage.
5. **Render remote cursors** (`renderParticipantCursors`): iterates `participants`,
   **skips the local user** (matched by email), and for each remote participant builds
   Monaco decorations — a colored `"|"` caret (via `afterContentStyle`) and a
   translucent selection highlight (`${color}30` = ~19% alpha). Applied via
   **`editor.deltaDecorations(previousIds, newDecorations)`**, storing the returned ids
   so the next update diffs cleanly. A `<style jsx global>` block defines the caret
   blink animation.

### 9.2 Lifecycle
A mount/unmount effect: if there's no session, `createSession(...)` and fire
`onSessionCreated`; if a `sessionId` exists but wasn't the initial prop, `joinSession`.
Cleanup calls `leaveSession`. Participant **colors are assigned server-side**
(`generateUserColor`) and only consumed on the client.

### 9.3 Reasoning & known weaknesses
- **Transport = Convex reactivity**, so no separate WebSocket server. This is the
  headline benefit of the stack.
- **Last-write-wins, not CRDT:** simple but lossy under true concurrency (two people
  typing at once can lose keystrokes). Fine for interviews where usually one person
  types at a time.
- **No debounce** means one DB mutation per keystroke — chatty, and each write rewrites
  the whole session doc (because `participants`/`code` are embedded). At interview scale
  (2 people) this is acceptable; it would not scale to large rooms.
- **Latent bug:** the cursor handlers close over the `code` value captured at mount, so a
  cursor move can resend a stale code snapshot.

> There are also **demo-only** editor variants — `CollaborativeEditing.tsx` and
> `CollaborativeEditor.tsx` use hardcoded mock collaborators, not Convex. Only
> `RealtimeCollaborativeEditor` is backend-real. See §14.

---

## 10. Deep dive: code execution

The one place the "action orchestrates, internal mutations persist" pattern appears
(`codeSessions.executeCode`, codeSessions.ts:261–348).

### 10.1 Why the split
Convex **queries and mutations run in a deterministic transactional sandbox with no
network access** — they cannot `fetch`. Only **actions** can call external services.
But actions have **no direct `ctx.db`** (they're not transactional). So an action that
needs to both call an API *and* write results must delegate the writes to mutations.

### 10.2 The flow
```
client useAction(executeCode)
  │
  ▼  ACTION (can fetch, no ctx.db)
  1. ctx.auth.getUserIdentity()  → optional; if present,
       ctx.runQuery(internal.users._getUserByClerkId) → resolve Convex user _id
  2. ctx.runMutation(internal.codeSessions._insertExecutionRequest)  → status "pending"  [txn write]
  3. look up PISTON_LANGUAGE_MAP[language]; if unsupported → _completeExecution(failed) + return
  4. fetch("https://emkc.org/api/v2/piston/execute", { language, version, files:[{name,content:code}] })  [external I/O]
  5. parse run: failed = run.code !== 0; output = run.stdout; error = run.stderr || "exited with N"
  6. ctx.runMutation(internal.codeSessions._completeExecution)  → status completed|failed  [txn write]
  7. return { executionId, status, output, error, executionTime }
  (try/catch: on network/parse error → _completeExecution(failed) + return failed)
```

- **Persistence is transactional and reactive:** because `_insertExecutionRequest` and
  `_completeExecution` are mutations, any client subscribed to that `executionRequests`
  row (or the session) sees `pending → completed/failed` live.
- **`_completeExecution`** also appends to the session's embedded `executionHistory`,
  capped at the last 10 entries.
- **Security:** untrusted user code runs in **Piston's sandbox off-platform** — never on
  our servers. Language/version/filename come from `PISTON_LANGUAGE_MAP`.

### 10.3 Execution on the frontend
Three executor components exist; only some are real:
- **`LiveCodeExecution.tsx`** — calls the real `api.codeSessions.executeCode` action,
  but *decorates* it with **simulated** streaming logs and fake CPU/memory metrics for
  visual flair (the `executionTime`/`output`/`status` are real; the live metrics are
  theatrical).
- **`RealtimeCollaborativeEditor`** — also calls the real action (Run button).
- **`CodeExecutor.tsx` / `EnhancedCodeExecutor.tsx`** — **simulate** output when no
  `onExecute` callback is passed (random pass/fail via `Math.random()`), i.e. demo
  components.

---

## 11. Deep dive: video (Stream.io)

### 11.1 Token minting (secret stays server-side)
`StreamClientProvider` (providers) builds the client with
`StreamVideoClient.getOrCreateInstance({apiKey, user, options, tokenProvider})`:
- **`getOrCreateInstance` (singleton)** returns an existing client for the same
  apiKey/user — preventing duplicate WebSocket connections across React re-mounts / dev
  Strict-Mode double-invoke.
- **User identity** for Stream is derived from Clerk `useUser()` (id, assembled name,
  avatar).
- **`tokenProvider` (two-tier fallback):** primary `fetch('/api/stream-token')` (server
  route: reads Clerk `currentUser()`, mints a JWT with `@stream-io/node-sdk`'s
  `generateUserToken` using `STREAM_SECRET_KEY`, returns `{token, userId}`). If that
  fails, it falls back to the **server action** `streamTokenProvider()`
  (`src/actions/stream.actions.ts`) — the same minting via `"use server"`. Two
  independent server paths → resilience. The public `NEXT_PUBLIC_STREAM_API_KEY` is fine
  in the browser; the secret never leaves the server.

### 11.2 Demo-mode fallback & the suppressed error
- If there's no API key or the Stream app lacks the **Video & Audio** product, the
  provider leaves `streamVideoClient = null` and renders children **without** the
  `<StreamVideo>` wrapper — "demo mode".
- **The suppressed `/calls` error:** when video isn't enabled, the Stream coordinator
  rejects `queryCalls` (a `POST /calls`). `useGetCalls` already catches that rejection,
  but the SDK *also* emits its own `console.error`, which **Next.js 15's dev overlay
  promotes to a red "Console Error"**. A custom `streamLogger` in `StreamClientProvider`
  drops exactly that one message (`error` level containing `client:post` + `/calls`) and
  passes everything else through. This is cosmetic — behavior is unchanged.

### 11.3 Call lifecycle & rooms
- **Creating a call:** `InterviewScheduleUI` / hooks call `client.call("default", id)`
  then `call.getOrCreate({data: {...settings_override...}})`. Scheduling sets
  `settings_override.recording = {mode:'available', quality:'1080p'}`, screensharing on,
  broadcasting off, `limits: {max_participants:10, max_duration_seconds:7200}` (2 h).
- **Joining:** `meeting/[id]/page.tsx` uses `useGetCallById(id)` → wraps in `<StreamCall>`
  → `<StreamTheme>` → pre-join `<MeetingSetUp>` (device toggles, `call.join()`), then
  `<EnhancedMeetingRoom>`. If no call is found, it falls back to `<LocalVideoCall>` (a
  pure `getUserMedia` browser call, no Stream).
- **Stream React hooks** used across rooms: `useCallStateHooks()` → `useCallCallingState`,
  `useParticipants`, `useLocalParticipant`, `useCallSession`, `useDominantSpeaker`,
  `useHasOngoingScreenShare`.
- **Rooms:** `MeetingRoom` (simple, real Stream) and `EnhancedMeetingRoom` (feature-rich
  layout, but chat / raise-hand / pin / mute are **local-only stubs** — the code comments
  admit chat "would need WebSocket/Stream Chat integration"). `EndCallButton` ties the
  Stream call end to `interviews.updateInterviewStatus("completed")` and is shown only to
  the call owner.

---

## 12. Deep dive: payments (Razorpay)

> **Why Razorpay and not Stripe.** Stripe's standard onboarding isn't available to
> individual developers in India — it requires a registered business entity (mostly
> for export/cross-border sales) or a foreign entity. Razorpay is India-based and
> straightforward to sign up for individually, so it replaced Stripe as the payment
> provider. The billing model is subscription-centric either way, but the mechanics
> below (checkout shape, webhook signing, event names, trial handling) are genuinely
> different, not a find-replace of vocabulary.

### 12.1 Checkout (`/api/razorpay/checkout`, POST)
- Initializes `new Razorpay({ key_id: NEXT_PUBLIC_RAZORPAY_KEY_ID, key_secret:
  RAZORPAY_KEY_SECRET })`, lazily per request (same build-time-secret reasoning as
  every other lazily-constructed client in this codebase — see §16.3/§17).
- Body `{planId, userId, email, plan}`; 400 if any of planId/userId/email missing.
- Calls `razorpay.subscriptions.create({ plan_id: planId, customer_notify: 1,
  total_count: 120, start_at, notes: {userId, plan, email} })`:
  - `notes` is Razorpay's arbitrary key-value metadata field (Stripe's `metadata`
    equivalent) — this is how the webhook later recovers which app user and plan a
    subscription belongs to, since Razorpay has no session/checkout-object concept.
  - `total_count: 120` — Razorpay subscriptions require a **finite** number of
    billing cycles; there's no "unlimited" option like Stripe's plain recurring
    price. 120 monthly cycles (10 years) stands in for an indefinite subscription
    that auto-renews each cycle until the user cancels.
  - `start_at` — Razorpay has no `trial_period_days` concept. The 14-day Pro trial
    is emulated by delaying the first charge: `start_at = now + 14 days` (Unix
    seconds) when `plan === "pro"`, otherwise `undefined` (charges immediately).
- Returns `{subscriptionId, keyId}` (not a checkout URL/session id — Razorpay's flow
  hands the subscription id to a client-side widget instead of redirecting).
- The **client** (`pricing/page.tsx`) loads Razorpay's `checkout.js` via `next/script`
  (`https://checkout.razorpay.com/v1/checkout.js`), POSTs here, then opens
  `new window.Razorpay({key: keyId, subscription_id: subscriptionId, prefill:
  {email}, handler, modal: {ondismiss}}).open()` — an **embedded modal on the same
  page**, not a redirect to a hosted page like Stripe Checkout. Free plan → toast;
  Enterprise → `mailto:` sales; missing plan id → error.

### 12.2 Webhook (`/api/razorpay/webhook`, POST) — the only server→Convex path
- Verifies the signature **manually**: `crypto.createHmac("sha256",
  RAZORPAY_WEBHOOK_SECRET).update(rawBody).digest("hex")`, compared to the
  `x-razorpay-signature` header via `crypto.timingSafeEqual` (400 on mismatch).
  Razorpay has no SDK helper for this the way Stripe's `webhooks.constructEvent` is —
  the HMAC check is hand-rolled. Uses `new ConvexHttpClient(CONVEX_URL)` (not the
  reactive client — there's no user session in a webhook).
- **Event routing** (payload shape is `{event, payload: {subscription: {entity}}}` or
  `{event, payload: {payment: {entity}}}` — Razorpay's shape, not Stripe's `event.type`
  + `event.data.object`):
  - `subscription.activated` / `subscription.charged` → reads `notes.userId`/`.plan`
    off the subscription entity, calls `updateSubscription` with
    plan/customer/subscription ids, `status: "active"`, `current_end` (× 1000 → ms).
  - `subscription.pending` / `subscription.halted` → `updateSubscriptionStatus` with
    `status: "past_due"`. **This case has no Stripe equivalent** — Razorpay
    surfaces these as distinct explicit states instead of folding them into a
    generic `.updated` event.
  - `subscription.cancelled` / `subscription.completed` → `cancelSubscription`.
  - `payment.failed` → `handlePaymentFailed` (dunning notice), subscription id read
    from `payload.payment.entity.subscription_id`.
  - No equivalent to Stripe's `invoice.payment_succeeded` no-op case — Razorpay's
    model is subscription-centric, not invoice/session-centric, so there's no
    separate "session completed" event to ignore.
- Returns 200.

### 12.3 The full lifecycle
```
Pricing page → POST /api/razorpay/checkout → razorpay.subscriptions.create(...)
   → client opens embedded Razorpay Checkout modal (14-day delayed start for pro)
   → on payment, Razorpay fires webhooks →
      subscription.activated / .charged  → updateSubscription       (→ plan active, achievements, notif)
      subscription.pending / .halted     → updateSubscriptionStatus (→ past_due)
      payment.failed                     → handlePaymentFailed      (dunning notice)
      subscription.cancelled / .completed→ cancelSubscription       (revert to free, keep customer id)
```
All webhook-driven writers look the user up by the `by_razorpay_subscription` index
(O(1)), except `updateSubscription` which keys by clerkId — read from the
subscription's `notes` field, the only identifier available at checkout time.

### 12.4 One remaining monetization gap (see §20)
`checkSubscriptionLimits` is **never enforced** — no backend function gates
`executeCode` or interview creation on the plan, so a free user has full access and
there's no functional reason to pay. (The other gap this section used to list — the
webhook route being blocked by the middleware's path mismatch — is resolved: the
Razorpay migration's middleware entry is the literal exact route path, see §8.1.)

---

## 13. Frontend architecture — routing, pages, hooks

**Every page under `src/app` is a Client Component** (`"use client"` at the top). The
app does **no server-side data fetching in pages** — all data flows through Convex
reactive `useQuery`/`useMutation`/`useAction` and Clerk/Stream client hooks. This is a
deliberate consequence of the reactive model: the UI is a live projection of Convex
state.

### 13.1 Routes

| URL | File | Type | What it does | Data |
|---|---|---|---|---|
| `/` | `app/page.tsx` **and** `app/(root)/page.tsx` | client | Home dashboard (welcome, quick actions, role-branched interview list). **Duplicate route — collision, see §20.** | `useUserRole`, `getMyInterviews` |
| `/code-editor` | `(root)/code-editor/page.tsx` | client | Full IDE shell: resizable panels, tabbed sidebar (explorer/git/ai/hints/plugins), editor/collab/terminal/analytics tabs, output/testing/problems. **Almost entirely local state / demo components — no Convex.** | none |
| `/meeting/:id` | `(root)/meeting/[id]/page.tsx` | client | Join a Stream call; loading → `LoaderUI`; no call → `LocalVideoCall` fallback; else `<StreamCall>` → `MeetingSetUp` → `EnhancedMeetingRoom` (code editor enabled). | `useGetCallById`, Clerk `useUser` |
| `/pricing` | `(root)/pricing/page.tsx` | client | 3 plan tiers, monthly/annual toggle, Razorpay checkout (embedded modal), current-plan banner, usage bars. | `getMySubscription`, `checkSubscriptionLimits`, Razorpay checkout.js |
| `/recordings` | `(root)/recordings/page.tsx` | client | Lists Stream call recordings (`queryRecordings`), demo cards when Stream not configured. | `useGetCalls` |
| `/schedule` | `(root)/schedule/page.tsx` | client | Two tabs: `InterviewScheduleUI` + `InterviewBookingSystem`. | `useUserRole` |
| — | `(root)/schedule/InterviewScheduleUI.tsx` | client | Creates a Stream call (`client.call().getOrCreate` with `settings_override`) **and** a Convex interview (`createInterview`), keyed by the same `streamCallId`. Merges Convex + localStorage interviews. Interviewer-only scheduling dialog. | `getUserByClerkId`, `getAllInterviews`/`getMyInterviews`, `getUsers`, `createInterview`, Stream client |
| `/dashboard` | `(admin)/dashboard/page.tsx` | client | Interviewer dashboard: interviews grouped by category, candidate info, Pass/Fail buttons (`updateInterviewStatus`), `CommentDialog`. | `getUsers`, `getAllInterviews`, `updateInterviewStatus` |
| `/dashboard/analytics` | `(admin)/dashboard/analytics/page.tsx` | client | Live metrics dashboard (Recharts); 30s refresh; **mostly mock data** — only user count, active-user count, interviews are real. | `getAllUsers`, `getAllInterviews`, `getActiveUsers`, `getMyNotifications` |
| `/sign-in`, `/sign-up` | `sign-in/[[...sign-in]]/`, `sign-up/[[...sign-up]]/` | — | **Empty directories — no `page.tsx`.** Optional catch-all folders scaffolded for Clerk's `<SignIn>/<SignUp>`, but the page components were never added (would 404 unless Clerk hosted pages / redirect env vars handle it). See §20. |

**Dynamic segments:** `[id]` (single) matches `/meeting/abc`; `[[...sign-in]]`
(optional catch-all, double brackets) matches `/sign-in` and any sub-path
(`/sign-in/sso-callback`) — the standard Clerk mount convention.

### 13.2 Custom hooks (`src/hooks/`)

- **`useUserRole()`** — Clerk `useUser()` + Convex `getUserByClerkId`. Returns
  `{isLoading, isInterviewer, isCandidate}` derived from `role`. The single source of
  role-based UI branching.
- **`useGetCalls()`** — Stream `queryCalls` filtered to calls the user created or is a
  member of; derives `endedCalls / upcomingCalls / liveCalls` by comparing `startsAt`
  to now. Graceful demo-mode fallback on Stream errors (this is where the suppressed
  `/calls` error originates).
- **`useGetCallById(id)`** — `client.call("default", id).getOrCreate(...)`; returns
  `{call, isCallLoading, isDemoMode}` with demo fallback when Stream video isn't
  enabled.
- **`useMeetingActions()`** — `createInstantMeeting()` (creates a call, routes to
  `/meeting/:id`, demo fallback via `crypto.randomUUID()`) and `joinMeeting(callId)`
  (routes to `/meeting/:id`).

> **Smell:** Convex `api` import paths vary across pages (`../../convex`,
> `@/../../convex`, `../../../../convex`, `../../../../../convex`) — all resolve to the
> generated api, but the inconsistency is a maintainability nit.

---

## 14. The component layer — real vs. demo

This is critical for an honest understanding: the app has a large, impressive-looking
IDE/SaaS surface, but **a substantial portion is demo/showcase UI with mock data.**
Knowing which is which is exactly the kind of thing an interviewer probes.

### 14.1 Genuinely backend-wired (Convex / Stream / Clerk)
- **Providers:** `ConvexClerkProvider`, `StreamClientProvider`, `ThemeProvider`.
- **`RealtimeCollaborativeEditor`** — real Convex-reactive collaboration (§9).
- **`LiveCodeExecution`** — calls the real `executeCode` action (with theatrical
  metrics).
- **`RealtimePresence`** — 30s presence heartbeat via `updatePresence` /
  `setUserOffline`; live `getActiveUsers`; avatars with device/role tooltips.
- **`RealtimeNotifications`** — live `getMyNotifications` / `getUnreadCount`; mark-read /
  delete mutations; plays a sound every 60s while unread.
- **`DynamicUserStatus`** — real user online/away status selector.
- **`LiveActivityFeed`** — live `analytics.getEventMetrics`.
- **`ConvexConnectionStatus`** — `useConvex()` connection banner.
- **`Navbar` / `DashboardBtn`** — role-gated via `useUserRole`.
- **`CommentDialog`** — real `addComment` / `getComments`.
- **Meeting/video real components:** `MeetingRoom`, `MeetingSetUp`, `CustomCallControls`,
  `EndCallButton`, `RecordingCard` (real Stream); `MeetingModal` / `MeetingCard` (reach
  the backend indirectly via `useMeetingActions`).

### 14.2 Real features on static/local data (not persisted)
- **`CodeEditor`** — the standalone interview editor: real Monaco with custom themes,
  IntelliSense config, gamified typing stats — but question data comes from
  `@/constants`, not Convex. Matrix mode mounts `CodeRain`; always mounts `EasterEgg`.
- **`EnhancedMeetingRoom`** — feature-rich room, but chat / raise-hand / pin / mute are
  local-only stubs.
- **`InterviewBookingSystem`** — large booking UI; local state + toast, not persisted.
- **`CollaborativeEditor` / `CollaborativeEditing`** — demo collaboration UIs with
  **hardcoded** collaborators (Alice/Bob), not Convex.
- **`MockMeetingRoom` / `LocalVideoCall`** — fallback video rooms; `LocalVideoCall` uses
  raw `getUserMedia`, no Stream.
- **`EnhancedCodeEditor` / `CodeExecutor` / `EnhancedCodeExecutor`** — editors/executors
  that simulate execution when no `onExecute` is provided (random pass/fail).

### 14.3 Showcase / demo / eye-candy (mock or purely visual)
`CodeRain` (Matrix canvas), `ParticleBackground`, `AnimatedCounter`, `CreativeLoader`,
`AnimatedCodeSnippet`, `TypewriterText`, `EasterEgg` (Konami code), `ThemeShowcase`,
`AchievementSystem` (mock), `PerformanceAnalytics` (mock charts), `GitIntegration` /
`GitIntegrationPanel` (mock), `IntegratedTerminal` (fake terminal), `FileExplorer`
(local-state tree, no real FS), `PluginSystem` (mock marketplace), and the three **AI**
components — `AICodeAssistant`, `AICodeCompletion`, `AIHintSystem` — which are **UI
shells with simulated/hardcoded responses; no LLM client is wired in.** (The
`aiSuggestions` table exists in the schema but nothing writes it.)

### 14.4 `src/components/ui/` — the shadcn/Radix primitive set (22 files)
`alert, avatar, badge, button, calendar, card, collapsible, context-menu, dialog,
dropdown-menu, input, label, popover, progress, resizable, scroll-area, select,
separator, switch, tabs, textarea, tooltip`. These are standard styled Radix wrappers
(the "new-york" shadcn style, `neutral` base color, CSS variables).

### 14.5 The three parallel stacks (a key insight)
- **Two editor stacks:** the real `RealtimeCollaborativeEditor` (Convex + Monaco
  `deltaDecorations`, version-based LWW) vs. the demo `EnhancedCodeEditor` /
  `CollaborativeEditor` / `CollaborativeEditing` (hardcoded collaborators, client-side
  exec).
- **Two meeting rooms:** `MeetingRoom` (simple, real) vs. `EnhancedMeetingRoom`
  (feature-rich, partly stubbed) + `MockMeetingRoom` / `LocalVideoCall` fallbacks.
- **Three executors:** only `LiveCodeExecution` and `RealtimeCollaborativeEditor` call
  the real Convex action; `CodeExecutor` / `EnhancedCodeExecutor` simulate.

---

## 15. Styling system

### 15.1 Tailwind — a dual v3-config / v4-engine setup
- The **active engine is Tailwind v4**: `postcss.config.mjs` uses
  `@tailwindcss/postcss`, and `globals.css` uses v4 syntax (`@import "tailwindcss"`,
  `@plugin`, `@theme`, `@custom-variant`).
- A legacy **`tailwind.config.js`** (v3-style) also exists: `darkMode: ["class"]`,
  content globs, container config, an `hsl(var(--…))` color mapping,
  `borderRadius` scale, accordion keyframes, and `require("tailwindcss-animate")`.
- **Discrepancy:** the JS config wraps tokens as `hsl(var(--…))`, but the CSS variables
  are actually **OKLCH** values. The v4 `@theme inline` mapping (raw `var(--…)`) is the
  correct/active path; the HSL wrapper in the JS config is legacy leftover that would
  mismatch. In practice the v4 CSS drives the theme.

### 15.2 `globals.css` (theme tokens & animations)
- **v4 header:** `@import "tailwindcss"`, `@plugin "tailwindcss-animate"`,
  `@custom-variant dark (&:is(.dark *))` (class-based dark mode), `@theme { --font-sans,
  --font-mono }` (Geist fonts).
- **`:root` (light) tokens — all OKLCH:** background/foreground/card/popover/primary/
  secondary/muted/accent/destructive/border/input/ring, chart colors `--chart-1..5`,
  `--radius: 0.625rem`, and a full sidebar token set.
- **`.dark` tokens:** inverted OKLCH values.
- **`@theme inline`:** maps the CSS vars into Tailwind v4 color tokens (`--color-*`) and
  a radius scale (`--radius-sm/md/lg/xl`).
- **`@layer base`:** applies border/ring defaults and `body { bg-background
  text-foreground }`.
- **Custom animations/utilities:** keyframes `float`, `pulse-glow`, `gradient-shift`,
  `typing`, `blink`, `code-rain`, `sparkle`, `slide-in`, `bounce-in`; utilities
  `.glass-morphism` (backdrop blur), `.neon-text/.neon-border`, `.matrix-bg`,
  `.hover-lift`; and a custom gradient webkit scrollbar.

### 15.3 shadcn/ui (`components.json`)
Style `new-york`, RSC + TSX, base color `neutral`, CSS variables on. Aliases:
`@/components`, `@/lib/utils`, `@/components/ui`, `@/lib`, `@/hooks`. Icon library:
**lucide**.

### 15.4 `cn()` (`src/lib/utils.ts`)
`cn(...inputs) = twMerge(clsx(inputs))`. `clsx` builds a conditional class string;
`tailwind-merge` resolves conflicting Tailwind utilities (last wins, e.g. `px-2 px-4`
→ `px-4`). The standard shadcn class-composition helper, used pervasively. `utils.ts`
also exports interview/date helpers: `groupInterviews`, `getCandidateInfo`,
`getInterviewerInfo`, `calculateRecordingDuration`, `getMeetingStatus`.

---

## 16. Build & configuration

### 16.1 `tsconfig.json` (app)
`target: ES2017`; `lib: [dom, dom.iterable, esnext]`; `module: esnext`;
`moduleResolution: bundler`; `strict: true`; `noEmit`, `allowJs`, `skipLibCheck`,
`esModuleInterop`, `resolveJsonModule`, `isolatedModules`, `incremental` all on; `jsx:
preserve`; Next TS plugin. **Path alias `@/*` → `./src/*`** (the `@/…` imports). Also
includes `convex/_generated/api.js`.

### 16.2 `convex/tsconfig.json`
Separate typecheck env for backend functions: `target/module: ESNext`,
`moduleResolution: Bundler`, `lib: [ES2021, dom]`, `jsx: react-jsx`, `strict: true`,
`isolatedModules`, `noEmit`; excludes `_generated`. (This is why the project runs
*two* typechecks — app and Convex.)

### 16.3 Other config
- **`next.config.ts`** — essentially empty (`NextConfig` with no options).
- **`postcss.config.mjs`** — single plugin `@tailwindcss/postcss` (Tailwind v4).
- **`eslint.config.mjs`** — flat config via `FlatCompat`, extends
  `next/core-web-vitals` + `next/typescript`.
- **`components.json`** — shadcn config (see §15.3).

### 16.4 `package.json` — dependencies (what each is for)
**Scripts:** `dev: next dev`, `build: next build`, `start: next start`, `lint: next
lint`.

**Runtime deps** — `@clerk/nextjs` (auth), `@monaco-editor/react` + `monaco-editor`
(code editor), `@stream-io/video-react-sdk` (client video) + `@stream-io/node-sdk`
(server token/call), `razorpay` (server SDK — subscriptions + checkout; the client
checkout widget is loaded via a `<script>` tag, not an npm package, and webhook
verification is a hand-rolled HMAC check, not an SDK helper), `convex` (reactive
backend client/server + `ConvexHttpClient`), `svix` (Clerk webhook signature
verification), `next` / `react` / `react-dom` (framework),
`next-themes` (dark mode), `framer-motion` (animation), `recharts` (charts), `date-fns`
(dates), `react-hot-toast` (toasts), `react-resizable-panels` (split panes),
`react-day-picker` (date picker), `lucide-react` (icons), `clsx` + `tailwind-merge`
(→ `cn()`), `class-variance-authority` (shadcn variants), `tailwindcss-animate`
(animation utilities), and the **Radix UI** primitives (`avatar`, `collapsible`,
`context-menu`, `dialog`, `dropdown-menu`, `label`, `popover`, `progress`, `scroll-area`,
`select`, `separator`, `slot`, `switch`, `tabs`, `tooltip`).

**Dev deps** — `typescript`, `eslint` + `eslint-config-next` + `@eslint/eslintrc`,
`tailwindcss` ^4 + `@tailwindcss/postcss`, and `@types/{node,react,react-dom}`.

### 16.5 Constants (`src/constants/index.ts`)
- **`INTERVIEW_CATEGORY`** — upcoming / completed / succeeded / failed (with badge
  variants) — drives the dashboard grouping.
- **`TIME_SLOTS`** — 30-min slots 09:00–17:00 for scheduling.
- **`QUICK_ACTIONS`** — 5 home-dashboard cards (New Call, Join Interview, Schedule,
  Recordings, Code Editor) with icon/color/gradient.
- **`CODING_QUESTIONS`** — 3 questions (Two Sum, Reverse String, Palindrome Number),
  each with `starterCode` for javascript/python/java and examples/constraints. Feeds
  the standalone `CodeEditor`.
- **`LANGUAGES`** — javascript / python / java (with icon paths). (Note: the *execution*
  layer's `PISTON_LANGUAGE_MAP` supports 10 languages; the *question* UI only offers 3.)

---

## 17. Environment variables

From `.env.example` / `.env.local` — grouped by service. `NEXT_PUBLIC_*` are exposed to
the browser (safe/public); everything else is server-only (secret).

| Variable | Scope | Used by |
|---|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | public | ClerkProvider |
| `CLERK_SECRET_KEY` | secret | Clerk server SDK |
| `CLERK_WEBHOOK_SECRET` | secret | `convex/http.ts` svix verification |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `_SIGN_UP_URL` | public | Clerk redirect targets |
| `CONVEX_DEPLOYMENT` | server | Convex CLI/deploy |
| `NEXT_PUBLIC_CONVEX_URL` | public | `ConvexReactClient`, `ConvexHttpClient` |
| `NEXT_PUBLIC_STREAM_API_KEY` | public | Stream client + token routes |
| `STREAM_SECRET_KEY` | secret | Stream token minting (route + server action) |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | public | Razorpay SDK (server) + checkout.js (client) — the key id is not secret |
| `RAZORPAY_KEY_SECRET` | secret | Razorpay SDK (checkout route only) |
| `RAZORPAY_WEBHOOK_SECRET` | secret | hand-rolled HMAC webhook signature verification |
| `NEXT_PUBLIC_RAZORPAY_PRO_PLAN_ID` / `_ENTERPRISE_PLAN_ID` | public | pricing page |
| `NEXT_PUBLIC_APP_URL` | public | post-payment redirect target (`handler` callback) |
| `SKIP_AUTH` | server (dev) | middleware dev bypass |
| `OPENAI_API_KEY`, `NEXT_PUBLIC_MIXPANEL_TOKEN`, `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID`, `NEXT_PUBLIC_ENABLE_*` | optional | declared but not wired to real integrations |

**Auth config coupling:** the Clerk instance behind `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
must match the hardcoded `domain` in `convex/auth.config.ts`, and the JWT template name
must be `convex` (matching `applicationID`).

---

## 18. End-to-end flow walkthroughs

**A. A user signs up.** Clerk hosts sign-up → on success Clerk fires a `user.created`
webhook → `POST /clerk-webhook` (Convex httpAction) → svix verifies the signature →
`users.syncUser` inserts a `users` row (role `candidate`). The client, now
authenticated, gets a Clerk JWT (`template: convex`) via `ConvexProviderWithClerk`;
Convex validates it against `auth.config.ts`; all authenticated queries now resolve
the user via `by_clerk_id`.

**B. An interviewer schedules an interview.** `InterviewScheduleUI` →
`client.call("default", uuid).getOrCreate({settings_override})` creates a Stream call →
`createInterview({streamCallId, candidateId, interviewerIds, ...})` persists the Convex
record with the same call id. The candidate's `getMyInterviews` (reactive) immediately
shows the new interview.

**C. Both join the meeting and collaborate.** `/meeting/:id` → `useGetCallById` →
`<StreamCall>` → `MeetingSetUp` (`call.join()`) → `EnhancedMeetingRoom` with the code
editor. The editor (`RealtimeCollaborativeEditor`) subscribes to `getSession`; each
keystroke → `updateCode` mutation → Convex pushes the new session to the other client →
Monaco re-renders code + remote cursor via `deltaDecorations`.

**D. They run the code.** Run button → `executeCode` action → inserts a `pending`
`executionRequests` row → `fetch` Piston → `_completeExecution` writes
output/error/time and appends to the session's `executionHistory` (last 10). Any client
subscribed to that row sees `pending → completed` live.

**E. The interviewer scores.** Dashboard Pass/Fail → `updateInterviewStatus("completed")`
(authorized: caller must be a participant) → sets `endTime`. `CommentDialog` →
`addComment({rating, content})`. `EndCallButton` (owner only) → `call.endCall()` +
status update.

**F. A candidate upgrades.** Pricing page → `POST /api/razorpay/checkout` → embedded
Razorpay Checkout modal (14-day delayed start for pro) → on payment, Razorpay
webhooks fire → `updateSubscription` sets the plan active, unlocks achievements,
notifies. (One remaining production caveat in §20.)

---

## 19. Design patterns & reasoning summary

- **BaaS composition** — delegate every hard problem (auth, video, payments, sandboxed
  execution, real-time) to a specialized managed service; write product logic, not
  infrastructure. *Trade-off:* four external dependencies; a single misconfig silently
  degrades a feature.
- **Reactive-database-as-transport** — Convex live queries replace a hand-written
  WebSocket layer for collaboration/presence/notifications. *Trade-off:* vendor lock-in;
  index-only query model.
- **Index-first data access** — every hot read has a declared index; denormalize
  (top-level `razorpaySubscriptionId`) when a value must be indexed. *Trade-off:* schema
  carries redundant/denormalized fields.
- **Action orchestrates, internal mutations persist** — isolate non-deterministic
  external I/O (Piston) in an action; keep all DB writes transactional and reactive in
  internal mutations. *Trade-off:* more moving parts than a single handler.
- **Two-layer auth** — edge middleware for UX + `ctx.auth` in every function for the
  real boundary; ownership checks on sensitive records. *Trade-off:* the middleware
  matcher must be kept correct — it previously wasn't, for the old Stripe webhook path
  (fixed as part of the Razorpay migration, see §8.1).
- **Graceful degradation ("demo mode")** — Stream/video failures fall back to
  local/demo UI instead of crashing. *Trade-off:* masks real config problems; lots of
  demo scaffolding blurs "what's real."
- **Secrets only in server routes / server actions** — public keys use `NEXT_PUBLIC_`;
  webhooks are signature-verified before any write.

---

## 20. Known issues, bugs & technical debt

These are the honest weaknesses — being able to name them is a strength.

> **Status (fixes applied).** Items **1, 2, 3, 4, 6, 7, 8, 10, 11, 12** below have
> been fixed in code (both `tsc` passes clean and the app compiles). Item **5** is
> config-only (needs a video-enabled Stream account — not a code change). Item **9**
> is a scope decision (the demo components are intentional showcase UI, not bugs), so
> it's documented, not "fixed." See the change notes inline.
>
> **Status (core-loop wiring — round 2).** The interview flow is now connected
> end-to-end:
> - **Interview ⇄ shared code session.** New race-safe mutation
>   `codeSessions.getOrCreateSessionForInterview` returns/creates the ONE session bound
>   to an interview. The meeting room (`meeting/[id]` → `EnhancedMeetingRoom`) now mounts
>   the **real `RealtimeCollaborativeEditor`** (interview-linked) instead of the static
>   single-player `CodeEditor`. The flagship collaborative editor is no longer orphaned.
> - **Interviewer role enforced** on `createInterview`, and a **self-service role
>   switch** (`users.updateMyRole` + `<RoleSwitcher/>` on the home page) makes the
>   interviewer experience reachable.
> - **Reminders actually fire:** `createInterview` schedules
>   `notifications._scheduleInterviewReminders` via `ctx.scheduler`, which uses
>   `ctx.scheduler.runAt` per reminder.
> - **`interview.score` is now written** — `comments.addComment` keeps it in sync with
>   the average interviewer rating.
> - **Live call timer** in `EnhancedMeetingRoom` (1s interval) instead of updating only
>   on incidental re-render; dead imports cleaned from the meeting/code-editor pages.
>
> **Still open (deliberately out of scope):** real video creds (config), the mock IDE
> surface (AI/git/terminal/plugins), the `InterviewBookingSystem` localStorage path,
> read-authorization on public queries, pagination, and the repo-wide ESLint debt
> (production `next build` has `eslint.ignoreDuringBuilds` set; `tsc` still gates types).

1. **(Resolved) Payment webhook was blocked by the middleware.** The public
   allow-list had `/api/webhooks(.*)` while the route was actually
   `/api/stripe/webhook` — a mismatch that would have made Clerk 404 Stripe's
   callbacks in production, so subscriptions would never have activated. Fixed
   alongside the Stripe→Razorpay migration: `isPublicRoute` in `src/middleware.ts`
   now carries the literal exact path `/api/razorpay/webhook`.
2. **Subscription limits are defined but never enforced.** `checkSubscriptionLimits`
   sets per-plan caps, but nothing gates `executeCode` or interview creation — a free
   user can do everything a paid user can, so there's no functional reason to pay.
   Fix: check `isAtLimit` at the top of the relevant action/mutation and throw.
3. **Duplicate root route.** Both `app/page.tsx` and `app/(root)/page.tsx` resolve to
   `/` — a Next.js route collision. One must be removed.
4. **Sign-in/sign-up pages don't exist.** The `[[...sign-in]]` / `[[...sign-up]]`
   folders are empty (no `page.tsx`) → `/sign-in` and `/sign-up` would 404 unless Clerk
   hosted pages / redirect env vars handle it.
5. **Stream credentials aren't video-enabled** — the app runs in demo mode; the SDK's
   `/calls` error is suppressed cosmetically. Real video needs a Video-enabled Stream
   app.
6. **No true scheduling.** `scheduleInterviewReminders` writes DB rows with future
   `createdAt` values — it does **not** use `ctx.scheduler`, so reminders never
   actually fire; `cleanupInactivePresence` exists but nothing invokes it (no cron).
7. **Over-broad reads.** `getUsers`/`getAllUsers` return the entire user table to any
   authenticated user (no admin gate).
8. **Collaboration is last-write-wins with no debounce.** One mutation per keystroke,
   whole-doc rewrites, no OT/CRDT — fine for 2 users, wouldn't scale to large rooms. A
   cursor handler also closes over stale `code`.
9. **Large demo surface.** Git panels, terminal, file explorer, plugin marketplace, AI
   assistant/completion/hints, achievements, performance analytics, and several
   editor/meeting variants are **mock/showcase** (no backend). The `aiSuggestions`
   table is unused.
10. **Usage under-counting.** `calculateCurrentUsage` counts interviews by `userId`
    against `by_candidate_id`, which stores Clerk id strings elsewhere — a latent
    mismatch.
11. **`getSubscriptionStats` MRR is a vanity metric** — user count × hardcoded prices,
    not actual Razorpay revenue.
12. **Inconsistent api import paths** and a partly-redundant `tailwind.config.js` (HSL
    wrapper over OKLCH vars).

---

## 21. Interview Q&A

**Q: Walk me through the architecture.** Serverless BaaS composition: Next.js UI +
Convex (reactive DB + serverless functions) as the backend, with Clerk/Stream/Razorpay/
Piston each owning one concern. Convex functions hold business logic; Next API routes
only hold secrets or receive webhooks.

**Q: Why Convex over Postgres/Mongo?** The product is real-time-first (collaborative
editing, presence). Convex gives live queries over WebSocket and end-to-end types with
no ORM or socket layer. Cost: vendor lock-in and an index-only query model.

**Q: How does real-time collaboration work with no WebSocket code?** `useQuery` opens a
Convex subscription; Convex records which documents/index-ranges the query read and
re-pushes when a mutation touches them. A keystroke is an `updateCode` mutation;
subscribers get the new session and Monaco repaints remote cursors via
`deltaDecorations`. It's version-based last-write-wins, not CRDT.

**Q: How do Clerk and Convex trust each other?** Clerk mints a JWT from a "convex"
template; `ConvexProviderWithClerk` attaches it to Convex requests; Convex verifies the
signature against Clerk's JWKS and checks issuer+audience from `auth.config.ts`; every
function reads `ctx.auth.getUserIdentity()`, whose `subject` is the Clerk id, and
resolves the user via `by_clerk_id`.

**Q: Where is authorization enforced?** Two layers: edge middleware (UX gate) and
`ctx.auth` inside every function (real boundary), plus per-record ownership checks
(interview participants, notification owners). I'd also point out the gaps
(`getAllUsers`, unenforced plan limits).

**Q: How do you run untrusted code safely?** Never on our infra — a Convex *action*
`fetch`es the Piston sandbox. Because actions can't write transactionally, internal
mutations record the pending request and then the result ("action orchestrates,
mutations persist").

**Q: Why an action and not a mutation for execution?** Mutations run in a deterministic
sandbox with no network; only actions can `fetch`. Actions have no `ctx.db`, so they
delegate writes to internal mutations.

**Q: How are secrets protected?** Only public keys use `NEXT_PUBLIC_`. Stream/Razorpay
secrets live in server routes; webhooks (Clerk via svix, Razorpay via a hand-rolled
HMAC signature check) are verified before any DB write.

**Q: What's not production-ready / what would you fix first?** Enforce plan limits
(the actual paywall — right now a free user has full access), enable video-capable
Stream creds, add the sign-in pages and a `/settings/billing` portal, remove the
duplicate root route, and replace fake reminders with `ctx.scheduler`. (The
webhook-route middleware mismatch that used to top this list is fixed — see §8.1/§20.)

**Q: How does it scale?** The Next server is stateless (serverless-deployable); Convex
and the managed services scale independently; hot paths use explicit indexes to stay
O(index). The collaboration model (whole-doc rewrites per keystroke) is the part that
wouldn't scale to large rooms.

**Q: What are the trade-offs of the BaaS approach?** Fast to build, minimal ops,
best-in-class per concern — but four external dependencies, vendor lock-in, and any one
misconfig silently degrades a feature (the Stream demo-mode fallback is the live
example; a middleware path mismatch on the billing webhook was another until it was
fixed during the Razorpay migration).

---

## 22. Glossary

- **BaaS** — Backend-as-a-Service; managed backends (Convex/Clerk/Stream) instead of
  self-hosted servers.
- **Convex query/mutation/action** — reactive read / transactional write / external-I/O
  function. Internal variants are callable only from other Convex functions.
- **`ctx.db` / `ctx.auth` / `ctx.runQuery` / `ctx.runMutation`** — the Convex function
  context: database handle, identity, and (in actions) delegation to queries/mutations.
- **`withIndex`** — binds a query to a declared index for a bounded lookup; required for
  efficient filtered reads (no ad-hoc `WHERE`).
- **`Doc<"t">` / `Id<"t">`** — generated document-shape and branded-id types.
- **Reactivity** — Convex re-runs and re-pushes a subscribed query when a write touches
  the documents/index-ranges it read.
- **`deltaDecorations`** — Monaco API to add/replace inline decorations (used for remote
  cursors/selections).
- **Route group `(name)`** — a Next.js folder that organizes routes and layouts without
  adding a URL segment.
- **`getOrCreateInstance`** — Stream's singleton client factory (prevents duplicate
  connections).
- **svix** — the webhook-signature library used to verify Clerk webhooks.
- **Last-write-wins (LWW)** — the conflict strategy here: the higher server `version`
  overwrites; no merge.
- **OT / CRDT** — operational transform / conflict-free replicated data types; the
  robust collaboration algorithms this app deliberately does *not* use.

---

*End of document. Every section is grounded in the actual source; where the code cuts
corners or has bugs (§20), this document says so — because understanding a system means
understanding its limits too.*




