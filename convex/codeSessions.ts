import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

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
      await ctx.db.patch(args.interviewId, {
        codeSessionId: sessionId,
      });
    }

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

    const participantIndex = session.participants.findIndex(
      p => p.userId === user._id
    );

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

    await ctx.db.insert("codeSnapshots", {
      sessionId: args.sessionId,
      code: args.code,
      timestamp: Date.now(),
      authorId: user._id,
      changeDescription: `Code updated by ${user.name}`,
    });

    return { success: true, version: session.version + 1 };
  },
});

export const getSession = query({
  args: {
    sessionId: v.id("codeSessions"),
  },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.sessionId);
    if (!session) return null;

    const participantsWithDetails = await Promise.all(
      session.participants.map(async (participant) => {
        const user = await ctx.db.get(participant.userId);
        return {
          ...participant,
          user: user ? {
            name: user.name,
            email: user.email,
            image: user.image,
          } : null,
        };
      })
    );

    return {
      ...session,
      participants: participantsWithDetails,
    };
  },
});

export const joinSession = mutation({
  args: {
    sessionId: v.id("codeSessions"),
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

    const existingParticipant = session.participants.find(
      p => p.userId === user._id
    );

    if (!existingParticipant) {
      const updatedParticipants = [
        ...session.participants,
        {
          userId: user._id,
          cursorPosition: { line: 0, column: 0 },
          selection: undefined,
          color: generateUserColor(user._id),
        },
      ];

      await ctx.db.patch(args.sessionId, {
        participants: updatedParticipants,
      });
    }

    return { success: true };
  },
});

export const leaveSession = mutation({
  args: {
    sessionId: v.id("codeSessions"),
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

    const updatedParticipants = session.participants.filter(
      p => p.userId !== user._id
    );

    await ctx.db.patch(args.sessionId, {
      participants: updatedParticipants,
    });

    return { success: true };
  },
});

export const executeCode = mutation({
  args: {
    sessionId: v.id("codeSessions"),
    code: v.string(),
    language: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const executionId = await ctx.db.insert("executionRequests", {
      sessionId: args.sessionId,
      code: args.code,
      language: args.language,
      status: "pending",
      timestamp: Date.now(),
    });

    setTimeout(async () => {
      const mockOutput = `Executing ${args.language} code...\n\nOutput:\nHello, World!\n\nExecution completed successfully.`;
      
      await ctx.db.patch(executionId, {
        status: "completed",
        output: mockOutput,
        executionTime: Math.random() * 2000,
        memoryUsed: Math.random() * 100,
      });

      const session = await ctx.db.get(args.sessionId);
      if (session) {
        const executionHistory = session.executionHistory || [];
        executionHistory.push({
          timestamp: Date.now(),
          output: mockOutput,
          error: undefined,
          executionTime: Math.random() * 2000,
        });

        await ctx.db.patch(args.sessionId, {
          executionHistory: executionHistory.slice(-10),
        });
      }
    }, 1000);

    return { executionId };
  },
});

export const getExecutionStatus = query({
  args: {
    executionId: v.id("executionRequests"),
  },
  handler: async (ctx, args) => {
    const execution = await ctx.db.get(args.executionId);
    return execution;
  },
});

export const getSessionHistory = query({
  args: {
    sessionId: v.id("codeSessions"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const snapshots = await ctx.db
      .query("codeSnapshots")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .order("desc")
      .take(args.limit || 50);

    const snapshotsWithAuthors = await Promise.all(
      snapshots.map(async (snapshot) => {
        const author = await ctx.db.get(snapshot.authorId);
        return {
          ...snapshot,
          author: author ? {
            name: author.name,
            email: author.email,
            image: author.image,
          } : null,
        };
      })
    );

    return snapshotsWithAuthors;
  },
});

function generateUserColor(userId: Id<"users">): string {
  const colors = [
    "#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", 
    "#FFEAA7", "#DDA0DD", "#98D8C8", "#FFD93D",
    "#6BCB77", "#4D96FF", "#FF6B9D", "#C44569"
  ];
  
  const hash = userId.split("").reduce((acc, char) => {
    return char.charCodeAt(0) + ((acc << 5) - acc);
  }, 0);
  
  return colors[Math.abs(hash) % colors.length];
}