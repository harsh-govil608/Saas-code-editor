import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Id } from "./_generated/dataModel";

export const trackEvent = mutation({
  args: {
    event: v.string(),
    properties: v.optional(v.any()),
    sessionId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    
    let userId: Id<"users"> | undefined;
    let teamId: Id<"teams"> | undefined;
    
    if (identity) {
      const user = await ctx.db
        .query("users")
        .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
        .unique();
      
      if (user) {
        userId = user._id;
        teamId = user.teamId;
      }
    }

    await ctx.db.insert("analytics", {
      userId,
      teamId,
      event: args.event,
      properties: args.properties,
      timestamp: Date.now(),
      sessionId: args.sessionId,
    });

    return { success: true };
  },
});

export const getEventMetrics = query({
  args: {
    event: v.optional(v.string()),
    timeRange: v.optional(v.object({
      start: v.number(),
      end: v.number(),
    })),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { event, timeRange, limit } = args;

    let events = event
      ? await ctx.db
          .query("analytics")
          .withIndex("by_event", (q) => q.eq("event", event))
          .order("desc")
          .take(limit || 1000)
      : await ctx.db.query("analytics").order("desc").take(limit || 1000);

    if (timeRange) {
      events = events.filter(
        (e) => e.timestamp >= timeRange.start && e.timestamp <= timeRange.end
      );
    }

    const eventCounts: { [key: string]: number } = {};
    const hourlyData: { [hour: string]: number } = {};
    
    events.forEach(event => {
      eventCounts[event.event] = (eventCounts[event.event] || 0) + 1;
      
      const hour = new Date(event.timestamp).getHours();
      const hourKey = `${hour}:00`;
      hourlyData[hourKey] = (hourlyData[hourKey] || 0) + 1;
    });

    return {
      totalEvents: events.length,
      eventCounts,
      hourlyData,
      events: events.slice(0, 100),
    };
  },
});

export const getUserMetrics = query({
  args: {
    userId: v.optional(v.id("users")),
    timeRange: v.optional(v.object({
      start: v.number(),
      end: v.number(),
    })),
  },
  handler: async (ctx, args) => {
    const { userId, timeRange } = args;

    let events = userId
      ? await ctx.db
          .query("analytics")
          .withIndex("by_user", (q) => q.eq("userId", userId))
          .order("desc")
          .collect()
      : await ctx.db.query("analytics").order("desc").collect();

    if (timeRange) {
      events = events.filter(
        (e) => e.timestamp >= timeRange.start && e.timestamp <= timeRange.end
      );
    }

    const uniqueUsers = new Set(events.filter(e => e.userId).map(e => e.userId));
    const sessionIds = new Set(events.filter(e => e.sessionId).map(e => e.sessionId));
    
    const eventsByType: { [key: string]: number } = {};
    events.forEach(event => {
      eventsByType[event.event] = (eventsByType[event.event] || 0) + 1;
    });

    return {
      totalEvents: events.length,
      uniqueUsers: uniqueUsers.size,
      uniqueSessions: sessionIds.size,
      eventsByType,
      averageEventsPerUser: uniqueUsers.size > 0 ? events.length / uniqueUsers.size : 0,
    };
  },
});

export const getTeamMetrics = query({
  args: {
    teamId: v.id("teams"),
    timeRange: v.optional(v.object({
      start: v.number(),
      end: v.number(),
    })),
  },
  handler: async (ctx, args) => {
    const { timeRange } = args;

    let events = await ctx.db
      .query("analytics")
      .withIndex("by_team", (q) => q.eq("teamId", args.teamId))
      .order("desc")
      .collect();

    if (timeRange) {
      events = events.filter(
        (e) => e.timestamp >= timeRange.start && e.timestamp <= timeRange.end
      );
    }

    const team = await ctx.db.get(args.teamId);
    const members = team ? await Promise.all(
      team.members.map(memberId => ctx.db.get(memberId))
    ) : [];

    const memberActivity: { [key: string]: number } = {};
    events.forEach(event => {
      if (event.userId) {
        const member = members.find(m => m?._id === event.userId);
        if (member) {
          memberActivity[member.name] = (memberActivity[member.name] || 0) + 1;
        }
      }
    });

    const dailyActivity: { [day: string]: number } = {};
    events.forEach(event => {
      const day = new Date(event.timestamp).toLocaleDateString();
      dailyActivity[day] = (dailyActivity[day] || 0) + 1;
    });

    return {
      teamName: team?.name,
      totalEvents: events.length,
      memberCount: members.length,
      memberActivity,
      dailyActivity,
      mostActiveUser: Object.entries(memberActivity).sort((a, b) => b[1] - a[1])[0],
    };
  },
});

export const getCodeExecutionMetrics = query({
  handler: async (ctx) => {
    const executions = await ctx.db
      .query("executionRequests")
      .order("desc")
      .take(1000);

    const languageStats: { [lang: string]: { count: number; avgTime: number } } = {};
    const statusCounts: { [status: string]: number } = {};
    let totalExecutionTime = 0;
    let successfulExecutions = 0;

    executions.forEach(exec => {
      statusCounts[exec.status] = (statusCounts[exec.status] || 0) + 1;
      
      if (exec.status === "completed") {
        successfulExecutions++;
        if (exec.executionTime) {
          totalExecutionTime += exec.executionTime;
        }
      }

      if (!languageStats[exec.language]) {
        languageStats[exec.language] = { count: 0, avgTime: 0 };
      }
      languageStats[exec.language].count++;
      
      if (exec.executionTime) {
        languageStats[exec.language].avgTime = 
          (languageStats[exec.language].avgTime * (languageStats[exec.language].count - 1) + exec.executionTime) / 
          languageStats[exec.language].count;
      }
    });

    return {
      totalExecutions: executions.length,
      successRate: executions.length > 0 ? (successfulExecutions / executions.length) * 100 : 0,
      averageExecutionTime: successfulExecutions > 0 ? totalExecutionTime / successfulExecutions : 0,
      languageStats,
      statusCounts,
      recentExecutions: executions.slice(0, 10),
    };
  },
});

export const getInterviewMetrics = query({
  handler: async (ctx) => {
    const interviews = await ctx.db.query("interviews").collect();
    
    const statusCounts: { [status: string]: number } = {};
    const dailyInterviews: { [day: string]: number } = {};
    let totalDuration = 0;
    let completedCount = 0;
    let totalScore = 0;
    let scoredCount = 0;

    interviews.forEach(interview => {
      statusCounts[interview.status] = (statusCounts[interview.status] || 0) + 1;
      
      const day = new Date(interview.startTime).toLocaleDateString();
      dailyInterviews[day] = (dailyInterviews[day] || 0) + 1;
      
      if (interview.endTime) {
        completedCount++;
        totalDuration += interview.endTime - interview.startTime;
      }
      
      if (interview.score) {
        totalScore += interview.score;
        scoredCount++;
      }
    });

    const averageDuration = completedCount > 0 ? totalDuration / completedCount : 0;
    const averageScore = scoredCount > 0 ? totalScore / scoredCount : 0;

    return {
      totalInterviews: interviews.length,
      statusCounts,
      dailyInterviews,
      averageDuration: Math.round(averageDuration / 60000),
      averageScore: Math.round(averageScore * 10) / 10,
      completionRate: interviews.length > 0 ? (completedCount / interviews.length) * 100 : 0,
      upcomingInterviews: interviews.filter(i => i.startTime > Date.now()).length,
    };
  },
});

export const getRealtimeMetrics = query({
  handler: async (ctx) => {
    const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
    
    const activePresence = await ctx.db
      .query("presence")
      .collect();
    
    const recentPresence = activePresence.filter(p => p.lastSeen > fiveMinutesAgo);
    
    const recentEvents = await ctx.db
      .query("analytics")
      .order("desc")
      .take(100);
    
    const recentAnalytics = recentEvents.filter(e => e.timestamp > fiveMinutesAgo);
    
    const activeSessions = await ctx.db
      .query("codeSessions")
      .collect();
    
    const recentSessions = activeSessions.filter(s => s.lastModified > fiveMinutesAgo);

    const locationCounts: { [location: string]: number } = {};
    recentPresence.forEach(p => {
      locationCounts[p.location] = (locationCounts[p.location] || 0) + 1;
    });

    return {
      activeUsers: recentPresence.length,
      activeSessions: recentSessions.length,
      recentEvents: recentAnalytics.length,
      locationBreakdown: locationCounts,
      peakTime: new Date().getHours() >= 9 && new Date().getHours() <= 17,
      systemLoad: {
        low: recentPresence.length < 10,
        medium: recentPresence.length >= 10 && recentPresence.length < 50,
        high: recentPresence.length >= 50,
      },
    };
  },
});