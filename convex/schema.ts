import {defineSchema, defineTable} from "convex/server";
import { v } from "convex/values";
export default defineSchema({
    users:defineTable({
        name: v.string(),
        email:v.string(),
        image:v.optional(v.string()),
        role: v.union(v.literal("candidate"),v.literal("interviewer")),
        clerkId: v.string(),
        subscription: v.optional(v.object({
            plan: v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise")),
            status: v.union(v.literal("active"), v.literal("canceled"), v.literal("past_due")),
            currentPeriodEnd: v.optional(v.number()),
            razorpayCustomerId: v.optional(v.string()),
            razorpaySubscriptionId: v.optional(v.string()),
        })),
        teamId: v.optional(v.id("teams")),
        lastActive: v.optional(v.number()),
        onlineStatus: v.optional(v.union(v.literal("online"), v.literal("away"), v.literal("offline"))),
        razorpaySubscriptionId: v.optional(v.string()),
    }).index("by_clerk_id",["clerkId"]).index("by_team",["teamId"]).index("by_razorpay_subscription",["razorpaySubscriptionId"]),
    
    teams: defineTable({
        name: v.string(),
        ownerId: v.id("users"),
        members: v.array(v.id("users")),
        plan: v.union(v.literal("starter"), v.literal("professional"), v.literal("enterprise")),
        settings: v.object({
            allowGuestAccess: v.boolean(),
            requireTwoFactor: v.boolean(),
            dataRetentionDays: v.number(),
        }),
        createdAt: v.number(),
    }).index("by_owner",["ownerId"]),
    
    interviews: defineTable({
        title: v.string(),
        description: v.optional(v.string()),
        startTime: v.number(),
        endTime: v.optional(v.number()),
        status: v.string(),
        streamCallId: v.string(),
        candidateId: v.string(),
        interviewerIds: v.array(v.string()),
        codeSessionId: v.optional(v.id("codeSessions")),
        score: v.optional(v.number()),
        feedback: v.optional(v.string()),
        recordingUrl: v.optional(v.string()),
        tags: v.optional(v.array(v.string())),
    }).index("by_candidate_id",["candidateId"]).index("by_stream_call_id", ["streamCallId"]).index("by_code_session",["codeSessionId"]),
    
    codeSessions: defineTable({
        interviewId: v.optional(v.id("interviews")),
        language: v.string(),
        code: v.string(),
        participants: v.array(v.object({
            userId: v.id("users"),
            cursorPosition: v.optional(v.object({
                line: v.number(),
                column: v.number(),
            })),
            selection: v.optional(v.object({
                start: v.object({ line: v.number(), column: v.number() }),
                end: v.object({ line: v.number(), column: v.number() }),
            })),
            color: v.string(),
        })),
        version: v.number(),
        lastModified: v.number(),
        executionHistory: v.optional(v.array(v.object({
            timestamp: v.number(),
            output: v.string(),
            error: v.optional(v.string()),
            executionTime: v.number(),
        }))),
    }).index("by_interview",["interviewId"]),
    
    presence: defineTable({
        userId: v.id("users"),
        sessionId: v.string(),
        location: v.string(),
        lastSeen: v.number(),
        deviceInfo: v.optional(v.object({
            browser: v.string(),
            os: v.string(),
            device: v.string(),
        })),
    }).index("by_user",["userId"]).index("by_session",["sessionId"]),
    
    notifications: defineTable({
        userId: v.id("users"),
        type: v.union(
            v.literal("interview_scheduled"),
            v.literal("interview_reminder"),
            v.literal("code_review"),
            v.literal("team_invite"),
            v.literal("system_update"),
            v.literal("achievement_unlocked")
        ),
        title: v.string(),
        message: v.string(),
        read: v.boolean(),
        actionUrl: v.optional(v.string()),
        createdAt: v.number(),
    }).index("by_user",["userId"]).index("by_read",["userId", "read"]),
    
    codeSnapshots: defineTable({
        sessionId: v.id("codeSessions"),
        code: v.string(),
        timestamp: v.number(),
        authorId: v.id("users"),
        changeDescription: v.optional(v.string()),
    }).index("by_session",["sessionId"]),
    
    analytics: defineTable({
        userId: v.optional(v.id("users")),
        teamId: v.optional(v.id("teams")),
        event: v.string(),
        properties: v.optional(v.any()),
        timestamp: v.number(),
        sessionId: v.optional(v.string()),
    }).index("by_user",["userId"]).index("by_team",["teamId"]).index("by_event",["event"]),
    
    aiSuggestions: defineTable({
        sessionId: v.id("codeSessions"),
        suggestion: v.string(),
        context: v.string(),
        accepted: v.optional(v.boolean()),
        timestamp: v.number(),
        confidence: v.number(),
    }).index("by_session",["sessionId"]),
    
    achievements: defineTable({
        userId: v.id("users"),
        type: v.string(),
        name: v.string(),
        description: v.string(),
        unlockedAt: v.number(),
        progress: v.optional(v.number()),
        maxProgress: v.optional(v.number()),
    }).index("by_user",["userId"]),
    
    comments: defineTable({
        content: v.string(),
        rating:v.number(),
        interviewerId: v.string(),
        interviewId: v.id("interviews"),
        lineNumber: v.optional(v.number()),
        codeSnippet: v.optional(v.string()),
        timestamp: v.number(),
    }).index("by_interview_id", ["interviewId"]),
    
    executionRequests: defineTable({
        sessionId: v.id("codeSessions"),
        code: v.string(),
        language: v.string(),
        status: v.union(v.literal("pending"), v.literal("running"), v.literal("completed"), v.literal("failed")),
        output: v.optional(v.string()),
        error: v.optional(v.string()),
        executionTime: v.optional(v.number()),
        memoryUsed: v.optional(v.number()),
        userId: v.optional(v.id("users")),
        timestamp: v.number(),
    }).index("by_session",["sessionId"]).index("by_status",["status"]).index("by_user_timestamp",["userId","timestamp"]),
});