import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

export const createNotification = mutation({
  args: {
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
    actionUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const notificationId = await ctx.db.insert("notifications", {
      userId: args.userId,
      type: args.type,
      title: args.title,
      message: args.message,
      read: false,
      actionUrl: args.actionUrl,
      createdAt: Date.now(),
    });

    return notificationId;
  },
});

export const getMyNotifications = query({
  args: {
    limit: v.optional(v.number()),
    unreadOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return [];

    let query = ctx.db.query("notifications");
    
    if (args.unreadOnly) {
      query = query.withIndex("by_read", (q) => 
        q.eq("userId", user._id).eq("read", false)
      );
    } else {
      query = query.withIndex("by_user", (q) => q.eq("userId", user._id));
    }

    const notifications = await query
      .order("desc")
      .take(args.limit || 50);

    return notifications;
  },
});

export const markAsRead = mutation({
  args: {
    notificationId: v.id("notifications"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const notification = await ctx.db.get(args.notificationId);
    if (!notification) throw new Error("Notification not found");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || notification.userId !== user._id) {
      throw new Error("Unauthorized");
    }

    await ctx.db.patch(args.notificationId, {
      read: true,
    });

    return { success: true };
  },
});

export const markAllAsRead = mutation({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("User not found");

    const unreadNotifications = await ctx.db
      .query("notifications")
      .withIndex("by_read", (q) => 
        q.eq("userId", user._id).eq("read", false)
      )
      .collect();

    for (const notification of unreadNotifications) {
      await ctx.db.patch(notification._id, { read: true });
    }

    return { marked: unreadNotifications.length };
  },
});

export const deleteNotification = mutation({
  args: {
    notificationId: v.id("notifications"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const notification = await ctx.db.get(args.notificationId);
    if (!notification) throw new Error("Notification not found");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || notification.userId !== user._id) {
      throw new Error("Unauthorized");
    }

    await ctx.db.delete(args.notificationId);

    return { success: true };
  },
});

export const getUnreadCount = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return 0;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return 0;

    const unreadNotifications = await ctx.db
      .query("notifications")
      .withIndex("by_read", (q) => 
        q.eq("userId", user._id).eq("read", false)
      )
      .collect();

    return unreadNotifications.length;
  },
});

export const sendBulkNotifications = mutation({
  args: {
    userIds: v.array(v.id("users")),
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
    actionUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const notifications = await Promise.all(
      args.userIds.map(async (userId) => {
        return await ctx.db.insert("notifications", {
          userId,
          type: args.type,
          title: args.title,
          message: args.message,
          read: false,
          actionUrl: args.actionUrl,
          createdAt: Date.now(),
        });
      })
    );

    return { sent: notifications.length };
  },
});

export const scheduleInterviewReminders = mutation({
  args: {
    interviewId: v.id("interviews"),
  },
  handler: async (ctx, args) => {
    const interview = await ctx.db.get(args.interviewId);
    if (!interview) throw new Error("Interview not found");

    const candidate = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", interview.candidateId))
      .unique();

    if (!candidate) throw new Error("Candidate not found");

    const reminderTimes = [
      { minutes: 60, title: "Interview in 1 hour" },
      { minutes: 15, title: "Interview in 15 minutes" },
      { minutes: 5, title: "Interview starting soon" },
    ];

    for (const reminder of reminderTimes) {
      const reminderTime = interview.startTime - (reminder.minutes * 60 * 1000);
      
      if (reminderTime > Date.now()) {
        await ctx.db.insert("notifications", {
          userId: candidate._id,
          type: "interview_reminder",
          title: reminder.title,
          message: `Your interview "${interview.title}" is starting in ${reminder.minutes} minutes.`,
          read: false,
          actionUrl: `/meeting/${interview.streamCallId}`,
          createdAt: reminderTime,
        });
      }
    }

    for (const interviewerId of interview.interviewerIds) {
      const interviewer = await ctx.db
        .query("users")
        .withIndex("by_clerk_id", (q) => q.eq("clerkId", interviewerId))
        .unique();

      if (interviewer) {
        await ctx.db.insert("notifications", {
          userId: interviewer._id,
          type: "interview_scheduled",
          title: "New Interview Scheduled",
          message: `You have an interview with ${candidate.name} scheduled for ${new Date(interview.startTime).toLocaleString()}`,
          read: false,
          actionUrl: `/meeting/${interview.streamCallId}`,
          createdAt: Date.now(),
        });
      }
    }

    return { success: true };
  },
});