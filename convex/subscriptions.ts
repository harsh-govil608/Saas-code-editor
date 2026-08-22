import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Id } from "./_generated/dataModel";

export const getMySubscription = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!user) return null;

    return user.subscription || { plan: "free", status: "active", currentPeriodEnd: null };
  },
});

export const updateSubscription = mutation({
  args: {
    userId: v.string(),
    plan: v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise")),
    razorpayCustomerId: v.string(),
    razorpaySubscriptionId: v.string(),
    status: v.union(v.literal("active"), v.literal("canceled"), v.literal("past_due")),
    currentPeriodEnd: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.userId))
      .unique();
    if (!user) throw new Error("User not found");

    await ctx.db.patch(user._id, {
      razorpaySubscriptionId: args.razorpaySubscriptionId,
      subscription: {
        plan: args.plan,
        status: args.status,
        currentPeriodEnd: args.currentPeriodEnd ?? Date.now() + 30 * 24 * 60 * 60 * 1000,
        razorpayCustomerId: args.razorpayCustomerId,
        razorpaySubscriptionId: args.razorpaySubscriptionId,
      },
    });

    await ctx.db.insert("notifications", {
      userId: user._id,
      type: "system_update",
      title: "Subscription Updated",
      message: `Your subscription has been upgraded to ${args.plan} plan!`,
      read: false,
      actionUrl: "/settings/billing",
      createdAt: Date.now(),
    });

    await ctx.db.insert("analytics", {
      userId: user._id,
      teamId: user.teamId,
      event: "subscription_upgraded",
      properties: { plan: args.plan, razorpaySubscriptionId: args.razorpaySubscriptionId },
      timestamp: Date.now(),
    });

    if (args.plan === "pro" || args.plan === "enterprise") {
      await unlockPremiumAchievements(ctx, user._id);
    }

    return { success: true };
  },
});

export const updateSubscriptionStatus = mutation({
  args: {
    razorpaySubscriptionId: v.string(),
    status: v.union(v.literal("active"), v.literal("canceled"), v.literal("past_due")),
    currentPeriodEnd: v.number(),
  },
  handler: async (ctx, args) => {
    // O(1) lookup via index instead of full table scan
    const user = await ctx.db
      .query("users")
      .withIndex("by_razorpay_subscription", (q) => q.eq("razorpaySubscriptionId", args.razorpaySubscriptionId))
      .unique();
    if (!user) throw new Error("User not found for subscription " + args.razorpaySubscriptionId);

    const currentSubscription = user.subscription;
    if (!currentSubscription) throw new Error("No subscription found");

    await ctx.db.patch(user._id, {
      subscription: {
        ...currentSubscription,
        status: args.status,
        currentPeriodEnd: args.currentPeriodEnd,
      },
    });

    if (args.status === "canceled") {
      await ctx.db.insert("notifications", {
        userId: user._id,
        type: "system_update",
        title: "Subscription Canceled",
        message: "Your subscription has been canceled. You'll retain access until the end of your billing period.",
        read: false,
        actionUrl: "/settings/billing",
        createdAt: Date.now(),
      });
    }

    return { success: true };
  },
});

export const cancelSubscription = mutation({
  args: {
    razorpaySubscriptionId: v.string(),
  },
  handler: async (ctx, args) => {
    // O(1) lookup via index
    const user = await ctx.db
      .query("users")
      .withIndex("by_razorpay_subscription", (q) => q.eq("razorpaySubscriptionId", args.razorpaySubscriptionId))
      .unique();
    if (!user) throw new Error("User not found for subscription " + args.razorpaySubscriptionId);

    await ctx.db.patch(user._id, {
      razorpaySubscriptionId: undefined,
      subscription: {
        plan: "free",
        status: "active",
        currentPeriodEnd: undefined,
        razorpayCustomerId: user.subscription?.razorpayCustomerId,
        razorpaySubscriptionId: undefined,
      },
    });

    await ctx.db.insert("notifications", {
      userId: user._id,
      type: "system_update",
      title: "Subscription Canceled",
      message: "Your subscription has been canceled. You now have a free account.",
      read: false,
      actionUrl: "/pricing",
      createdAt: Date.now(),
    });

    await ctx.db.insert("analytics", {
      userId: user._id,
      teamId: user.teamId,
      event: "subscription_canceled",
      properties: { previousPlan: user.subscription?.plan },
      timestamp: Date.now(),
    });

    return { success: true };
  },
});

export const handlePaymentFailed = mutation({
  args: { razorpaySubscriptionId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_razorpay_subscription", (q) => q.eq("razorpaySubscriptionId", args.razorpaySubscriptionId))
      .unique();
    if (!user) return { success: false };

    await ctx.db.insert("notifications", {
      userId: user._id,
      type: "system_update",
      title: "Payment Failed",
      message: "Your payment failed. Please update your payment method to continue using premium features.",
      read: false,
      actionUrl: "/settings/billing",
      createdAt: Date.now(),
    });

    return { success: true };
  },
});

export const checkSubscriptionLimits = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!user) return null;

    const plan = user.subscription?.plan || "free";

    const limits = {
      free:       { maxInterviews: 3,  maxCodeExecutions: 50,   maxStorageGB: 1,   maxTeamMembers: 1,  features: ["basic_editor", "limited_executions"] },
      pro:        { maxInterviews: 50, maxCodeExecutions: 1000, maxStorageGB: 10,  maxTeamMembers: 5,  features: ["advanced_editor", "unlimited_executions", "ai_assistance", "analytics"] },
      enterprise: { maxInterviews: -1, maxCodeExecutions: -1,   maxStorageGB: 100, maxTeamMembers: -1, features: ["all_features", "priority_support", "custom_integrations", "white_label"] },
    };

    const currentUsage = await calculateCurrentUsage(ctx, user._id, identity.subject);

    return {
      plan,
      limits: limits[plan],
      usage: currentUsage,
      isAtLimit: {
        interviews: limits[plan].maxInterviews !== -1 && currentUsage.interviews >= limits[plan].maxInterviews,
        executions: limits[plan].maxCodeExecutions !== -1 && currentUsage.executions >= limits[plan].maxCodeExecutions,
      },
    };
  },
});

async function calculateCurrentUsage(ctx: any, userId: Id<"users">, clerkId: string) {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  // interviews.candidateId stores the Clerk id STRING (not a Convex user _id),
  // so the by_candidate_id lookup must be keyed by clerkId — using user._id here
  // matched nothing and under-counted to zero.
  const interviews = await ctx.db
    .query("interviews")
    .withIndex("by_candidate_id", (q: any) => q.eq("candidateId", clerkId))
    .collect();
  const monthlyInterviews = interviews.filter((i: any) => i.startTime >= startOfMonth);

  // Use compound index to get only this user's executions this month
  const executions = await ctx.db
    .query("executionRequests")
    .withIndex("by_user_timestamp", (q: any) => q.eq("userId", userId).gte("timestamp", startOfMonth))
    .collect();

  return {
    interviews: monthlyInterviews.length,
    executions: executions.length,
    storage: 0,
  };
}

async function unlockPremiumAchievements(ctx: any, userId: Id<"users">) {
  const achievements = [
    { type: "subscription", name: "Pro Member", description: "Upgraded to a premium subscription" },
    { type: "feature",      name: "Power User", description: "Unlocked advanced features" },
  ];

  for (const achievement of achievements) {
    const existing = await ctx.db
      .query("achievements")
      .withIndex("by_user", (q: any) => q.eq("userId", userId))
      .filter((q: any) => q.eq(q.field("type"), achievement.type))
      .unique();

    if (!existing) {
      await ctx.db.insert("achievements", {
        userId,
        ...achievement,
        unlockedAt: Date.now(),
        progress: 100,
        maxProgress: 100,
      });

      await ctx.db.insert("notifications", {
        userId,
        type: "achievement_unlocked",
        title: "Achievement Unlocked!",
        message: `You've unlocked: ${achievement.name}`,
        read: false,
        actionUrl: "/profile/achievements",
        createdAt: Date.now(),
      });
    }
  }
}

export const getSubscriptionStats = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const users = await ctx.db.query("users").collect();
    const pricing = { free: 0, pro: 49, enterprise: 299 };
    const stats = { total: users.length, free: 0, pro: 0, enterprise: 0, mrr: 0, arr: 0 };

    users.forEach(user => {
      const sub = user.subscription;
      const plan = (sub?.plan || "free") as keyof typeof pricing;
      stats[plan]++;
      // Count revenue only from currently-ACTIVE paid subscriptions, not every user
      // on a paid tier (canceled/past_due don't pay). NOTE: this is still derived from
      // local plan state — true MRR should come from Razorpay's reporting/subscription API.
      if (plan !== "free" && sub?.status === "active") stats.mrr += pricing[plan];
    });

    stats.arr = stats.mrr * 12;
    const paid = stats.pro + stats.enterprise;

    return {
      ...stats,
      conversionRate: stats.total > 0 ? Math.round((paid / stats.total) * 10000) / 100 : 0,
      avgRevenuePerUser: stats.total > 0 ? Math.round((stats.mrr / stats.total) * 100) / 100 : 0,
    };
  },
});
