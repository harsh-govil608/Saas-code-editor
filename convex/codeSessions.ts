import { v } from "convex/values";
import { mutation, query, action, internalMutation } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";

// The code-execution endpoint. The public Piston API (emkc.org) went whitelist-only on
// 2026-02-15 and now 401s, so point PISTON_URL at a self-hosted or whitelisted Piston
// "execute" endpoint to enable server-side multi-language execution:
//   npx convex env set PISTON_URL https://<your-piston-host>/api/v2/execute
// (Self-hosted Piston's path is /api/v2/execute; the old public one was /api/v2/piston/execute.)
function pistonExecuteUrl(): string {
  return process.env.PISTON_URL || "https://emkc.org/api/v2/piston/execute";
}

export const createSession = mutation({
  args: {
    interviewId: v.optional(v.id("interviews")),
    language: v.string(),
    initialCode: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!user) throw new Error("User not found");

    const sessionId = await ctx.db.insert("codeSessions", {
      interviewId: args.interviewId,
      language: args.language,
      code: args.initialCode,
      participants: [{
        userId: user._id,
        cursorPosition: { line: 0, column: 0 },
        selection: undefined,
        color: generateUserColor(user._id),
      }],
      version: 1,
      lastModified: Date.now(),
      executionHistory: [],
    });

    if (args.interviewId) {
      await ctx.db.patch(args.interviewId, { codeSessionId: sessionId });
    }

    return sessionId;
  },
});

// Returns the single code session bound to an interview, creating + linking one on
// first call. Idempotent and race-safe: concurrent callers conflict on the interview
// patch / by_interview read under Convex's optimistic concurrency and retry into the
// existing session, so every participant in an interview shares ONE session.
export const getOrCreateSessionForInterview = mutation({
  args: {
    interviewId: v.id("interviews"),
    language: v.optional(v.string()),
    initialCode: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<Id<"codeSessions">> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!user) throw new Error("User not found");

    const interview = await ctx.db.get(args.interviewId);
    if (!interview) throw new Error("Interview not found");

    // Already linked?
    if (interview.codeSessionId) {
      const existing = await ctx.db.get(interview.codeSessionId);
      if (existing) return interview.codeSessionId;
    }
    // A session exists for this interview but the link is missing — repair + return it.
    const byInterview = await ctx.db
      .query("codeSessions")
      .withIndex("by_interview", (q) => q.eq("interviewId", args.interviewId))
      .first();
    if (byInterview) {
      if (!interview.codeSessionId) {
        await ctx.db.patch(args.interviewId, { codeSessionId: byInterview._id });
      }
      return byInterview._id;
    }

    // Create the interview's session and link it.
    const sessionId = await ctx.db.insert("codeSessions", {
      interviewId: args.interviewId,
      language: args.language || "javascript",
      code: args.initialCode || "// Start coding here...",
      participants: [{
        userId: user._id,
        cursorPosition: { line: 0, column: 0 },
        selection: undefined,
        color: generateUserColor(user._id),
      }],
      version: 1,
      lastModified: Date.now(),
      executionHistory: [],
    });
    await ctx.db.patch(args.interviewId, { codeSessionId: sessionId });
    return sessionId;
  },
});

export const updateCode = mutation({
  args: {
    sessionId: v.id("codeSessions"),
    code: v.string(),
    cursorPosition: v.optional(v.object({
      line: v.number(),
      column: v.number(),
    })),
    selection: v.optional(v.object({
      start: v.object({ line: v.number(), column: v.number() }),
      end: v.object({ line: v.number(), column: v.number() }),
    })),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!user) throw new Error("User not found");

    const session = await ctx.db.get(args.sessionId);
    if (!session) throw new Error("Session not found");

    const participantIndex = session.participants.findIndex(p => p.userId === user._id);
    let updatedParticipants = [...session.participants];

    if (participantIndex >= 0) {
      updatedParticipants[participantIndex] = {
        ...updatedParticipants[participantIndex],
        cursorPosition: args.cursorPosition || updatedParticipants[participantIndex].cursorPosition,
        selection: args.selection,
      };
    } else {
      updatedParticipants.push({
        userId: user._id,
        cursorPosition: args.cursorPosition || { line: 0, column: 0 },
        selection: args.selection,
        color: generateUserColor(user._id),
      });
    }

    await ctx.db.patch(args.sessionId, {
      code: args.code,
      participants: updatedParticipants,
      version: session.version + 1,
      lastModified: Date.now(),
    });

    // Only snapshot every 30 seconds to prevent unbounded growth
    const recentSnapshot = await ctx.db
      .query("codeSnapshots")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .order("desc")
      .first();

    if (!recentSnapshot || Date.now() - recentSnapshot.timestamp > 30_000) {
      await ctx.db.insert("codeSnapshots", {
        sessionId: args.sessionId,
        code: args.code,
        timestamp: Date.now(),
        authorId: user._id,
        changeDescription: `Code updated by ${user.name}`,
      });
    }

    return { success: true, version: session.version + 1 };
  },
});

export const getSession = query({
  args: { sessionId: v.id("codeSessions") },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.sessionId);
    if (!session) return null;
    // Only participants of the session (or its interview) may read the code buffer.
    if (!(await callerCanAccessSession(ctx, session))) return null;

    const participantsWithDetails = await Promise.all(
      session.participants.map(async (participant) => {
        const user = await ctx.db.get(participant.userId);
        return {
          ...participant,
          user: user ? { name: user.name, email: user.email, image: user.image } : null,
        };
      })
    );

    return { ...session, participants: participantsWithDetails };
  },
});

export const joinSession = mutation({
  args: { sessionId: v.id("codeSessions") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!user) throw new Error("User not found");

    const session = await ctx.db.get(args.sessionId);
    if (!session) throw new Error("Session not found");

    const alreadyIn = session.participants.some(p => p.userId === user._id);
    if (!alreadyIn) {
      await ctx.db.patch(args.sessionId, {
        participants: [
          ...session.participants,
          {
            userId: user._id,
            cursorPosition: { line: 0, column: 0 },
            selection: undefined,
            color: generateUserColor(user._id),
          },
        ],
      });
    }

    return { success: true };
  },
});

export const leaveSession = mutation({
  args: { sessionId: v.id("codeSessions") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!user) throw new Error("User not found");

    const session = await ctx.db.get(args.sessionId);
    if (!session) throw new Error("Session not found");

    await ctx.db.patch(args.sessionId, {
      participants: session.participants.filter(p => p.userId !== user._id),
    });

    return { success: true };
  },
});

// Internal: insert pending execution record
export const _insertExecutionRequest = internalMutation({
  args: {
    sessionId: v.id("codeSessions"),
    code: v.string(),
    language: v.string(),
    userId: v.optional(v.id("users")),
  },
  handler: async (ctx, args): Promise<Id<"executionRequests">> => {
    return await ctx.db.insert("executionRequests", {
      sessionId: args.sessionId,
      code: args.code,
      language: args.language,
      userId: args.userId,
      status: "pending",
      timestamp: Date.now(),
    });
  },
});

// Internal: write execution result back and update session history
export const _completeExecution = internalMutation({
  args: {
    executionId: v.id("executionRequests"),
    sessionId: v.id("codeSessions"),
    status: v.union(v.literal("completed"), v.literal("failed")),
    output: v.optional(v.string()),
    error: v.optional(v.string()),
    executionTime: v.number(),
  },
  handler: async (ctx, args): Promise<void> => {
    await ctx.db.patch(args.executionId, {
      status: args.status,
      output: args.output,
      error: args.error,
      executionTime: args.executionTime,
    });

    const session = await ctx.db.get(args.sessionId);
    if (session) {
      const executionHistory = session.executionHistory || [];
      executionHistory.push({
        timestamp: Date.now(),
        output: args.output || "",
        error: args.error,
        executionTime: args.executionTime,
      });
      await ctx.db.patch(args.sessionId, {
        executionHistory: executionHistory.slice(-10),
      });
    }
  },
});

const PISTON_LANGUAGE_MAP: Record<string, { language: string; version: string; fileName: string }> = {
  javascript: { language: "javascript", version: "*", fileName: "main.js" },
  typescript: { language: "typescript", version: "*", fileName: "main.ts" },
  python:     { language: "python",     version: "*", fileName: "main.py" },
  java:       { language: "java",       version: "*", fileName: "Main.java" },
  cpp:        { language: "c++",        version: "*", fileName: "main.cpp" },
  c:          { language: "c",          version: "*", fileName: "main.c" },
  go:         { language: "go",         version: "*", fileName: "main.go" },
  rust:       { language: "rust",       version: "*", fileName: "main.rs" },
  ruby:       { language: "ruby",       version: "*", fileName: "main.rb" },
  php:        { language: "php",        version: "*", fileName: "main.php" },
};

export const executeCode = action({
  args: {
    sessionId: v.id("codeSessions"),
    code: v.string(),
    language: v.string(),
  },
  handler: async (ctx, args): Promise<{ executionId: Id<"executionRequests">; status: "completed" | "failed"; output?: string; error?: string; executionTime: number }> => {
    const identity = await ctx.auth.getUserIdentity();
    let userId: Id<"users"> | undefined;
    if (identity) {
      const user: { _id: Id<"users"> } | null = await ctx.runQuery(internal.users._getUserByClerkId, { clerkId: identity.subject });
      if (user) userId = user._id;

      // Enforce per-plan monthly execution limits (free: 50, pro: 1000, enterprise: ∞).
      // Without this, paid limits were computed but never applied — a free user had
      // unlimited runs. Block over-limit runs before touching Piston.
      const limits = await ctx.runQuery(api.subscriptions.checkSubscriptionLimits, {});
      if (limits?.isAtLimit.executions) {
        const error = `Monthly code-execution limit reached on the ${limits.plan} plan (${limits.limits.maxCodeExecutions}/month). Upgrade to run more.`;
        const blockedId = await ctx.runMutation(internal.codeSessions._insertExecutionRequest, {
          sessionId: args.sessionId, code: args.code, language: args.language, userId,
        });
        await ctx.runMutation(internal.codeSessions._completeExecution, {
          executionId: blockedId, sessionId: args.sessionId, status: "failed", error, executionTime: 0,
        });
        return { executionId: blockedId, status: "failed" as const, error, executionTime: 0 };
      }
    }

    const executionId = await ctx.runMutation(internal.codeSessions._insertExecutionRequest, {
      sessionId: args.sessionId,
      code: args.code,
      language: args.language,
      userId,
    });

    const pistonLang = PISTON_LANGUAGE_MAP[args.language];
    const startTime = Date.now();

    if (!pistonLang) {
      const error = `Unsupported language: ${args.language}`;
      await ctx.runMutation(internal.codeSessions._completeExecution, {
        executionId,
        sessionId: args.sessionId,
        status: "failed",
        error,
        executionTime: 0,
      });
      return { executionId, status: "failed" as const, error, executionTime: 0 };
    }

    try {
      const response = await fetch(pistonExecuteUrl(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: pistonLang.language,
          version: pistonLang.version,
          files: [{ name: pistonLang.fileName, content: args.code }],
        }),
      });

      if (!response.ok) {
        throw new Error(`Piston API error ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      const run = result.run;
      const executionTime = Date.now() - startTime;
      const failed = run.code !== 0;
      const output: string | undefined = run.stdout || undefined;
      const error: string | undefined = run.stderr || (failed ? `Process exited with code ${run.code}` : undefined);

      await ctx.runMutation(internal.codeSessions._completeExecution, {
        executionId,
        sessionId: args.sessionId,
        status: failed ? "failed" : "completed",
        output,
        error,
        executionTime,
      });

      return {
        executionId,
        status: (failed ? "failed" : "completed") as "completed" | "failed",
        output,
        error,
        executionTime,
      };
    } catch (err) {
      const executionTime = Date.now() - startTime;
      const error = err instanceof Error ? err.message : "Execution failed";
      await ctx.runMutation(internal.codeSessions._completeExecution, {
        executionId,
        sessionId: args.sessionId,
        status: "failed",
        error,
        executionTime,
      });
      return { executionId, status: "failed" as const, error, executionTime };
    }
  },
});

// Session-less real code execution for the standalone editor / playground (which has
// no codeSession, so the session-bound executeCode above can't be used). Runs the code
// on the Piston sandbox and returns the result WITHOUT any DB writes.
export const runCode = action({
  args: {
    code: v.string(),
    language: v.string(),
  },
  handler: async (
    _ctx,
    args
  ): Promise<{ status: "completed" | "failed"; output?: string; error?: string; executionTime: number }> => {
    const pistonLang = PISTON_LANGUAGE_MAP[args.language];
    const startTime = Date.now();

    if (!pistonLang) {
      return { status: "failed", error: `Unsupported language: ${args.language}`, executionTime: 0 };
    }

    try {
      const response = await fetch(pistonExecuteUrl(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: pistonLang.language,
          version: pistonLang.version,
          files: [{ name: pistonLang.fileName, content: args.code }],
        }),
      });

      if (!response.ok) {
        throw new Error(`Piston API error ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      const run = result.run;
      const executionTime = Date.now() - startTime;
      const failed = run.code !== 0;
      return {
        status: (failed ? "failed" : "completed") as "completed" | "failed",
        output: run.stdout || undefined,
        error: run.stderr || (failed ? `Process exited with code ${run.code}` : undefined),
        executionTime,
      };
    } catch (err) {
      return {
        status: "failed",
        error: err instanceof Error ? err.message : "Execution failed",
        executionTime: Date.now() - startTime,
      };
    }
  },
});

export const getExecutionStatus = query({
  args: { executionId: v.id("executionRequests") },
  handler: async (ctx, args) => {
    const request = await ctx.db.get(args.executionId);
    if (!request) return null;
    // Gate on the owning session's access rules.
    const session = await ctx.db.get(request.sessionId);
    if (!session || !(await callerCanAccessSession(ctx, session))) return null;
    return request;
  },
});

export const getSessionHistory = query({
  args: {
    sessionId: v.id("codeSessions"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.sessionId);
    if (!session || !(await callerCanAccessSession(ctx, session))) return [];

    const snapshots = await ctx.db
      .query("codeSnapshots")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .order("desc")
      .take(args.limit || 50);

    return await Promise.all(
      snapshots.map(async (snapshot) => {
        const author = await ctx.db.get(snapshot.authorId);
        return {
          ...snapshot,
          author: author ? { name: author.name, email: author.email, image: author.image } : null,
        };
      })
    );
  },
});

// Read-authorization for a code session. A caller may read a session only if they are a
// participant of it, or a participant (candidate/interviewer) of its linked interview.
// The interview branch also permits access in the brief window before joinSession lands.
async function callerCanAccessSession(ctx: any, session: any): Promise<boolean> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return false;
  const user = await ctx.db
    .query("users")
    .withIndex("by_clerk_id", (q: any) => q.eq("clerkId", identity.subject))
    .unique();
  if (!user) return false;
  if (session.participants.some((p: any) => p.userId === user._id)) return true;
  if (session.interviewId) {
    const interview = await ctx.db.get(session.interviewId);
    if (
      interview &&
      (interview.candidateId === identity.subject ||
        interview.interviewerIds.includes(identity.subject))
    ) {
      return true;
    }
  }
  return false;
}

function generateUserColor(userId: Id<"users">): string {
  const colors = [
    "#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4",
    "#FFEAA7", "#DDA0DD", "#98D8C8", "#FFD93D",
    "#6BCB77", "#4D96FF", "#FF6B9D", "#C44569",
  ];
  const hash = userId.split("").reduce((acc, char) => char.charCodeAt(0) + ((acc << 5) - acc), 0);
  return colors[Math.abs(hash) % colors.length];
}
