import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Doc } from "./_generated/dataModel";

export const updatePresence = mutation({
  args: {
    location: v.string(),
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return { success: false, error: "Not authenticated" };

    let user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    // Auto-create user if doesn't exist
    if (!user) {
      const userId = await ctx.db.insert("users", {
        clerkId: identity.subject,
        name: identity.name || "Anonymous User",
        email: identity.email || `${identity.subject}@temp.com`,
        image: identity.pictureUrl,
        role: "candidate",
        lastActive: Date.now(),
        onlineStatus: "online",
      });
      
      user = await ctx.db.get(userId);
      if (!user) return { success: false, error: "Failed to create user" };
    }

    const existingPresence = await ctx.db
      .query("presence")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();

    const deviceInfo = {
      browser: "Chrome",
      os: "Windows",
      device: "Desktop",
    };

    if (existingPresence) {
      await ctx.db.patch(existingPresence._id, {
        location: args.location,
        sessionId: args.sessionId,
        lastSeen: Date.now(),
        deviceInfo,
      });
    } else {
      await ctx.db.insert("presence", {
        userId: user._id,
        sessionId: args.sessionId,
        location: args.location,
        lastSeen: Date.now(),
        deviceInfo,
      });
    }

    await ctx.db.patch(user._id, {
      lastActive: Date.now(),
      onlineStatus: "online",
    });

    return { success: true };
  },
});

export const getActiveUsers = query({
  args: {
    location: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
    
    let presenceQuery = ctx.db.query("presence");
    
    const allPresence = await presenceQuery.collect();
    
    const activePresence = allPresence.filter(p => 
      p.lastSeen > fiveMinutesAgo && 
      (!args.location || p.location === args.location)
    );

    const activeUsers = await Promise.all(
      activePresence.map(async (presence) => {
        const user = await ctx.db.get(presence.userId);
        return {
          ...user,
          presence: {
            location: presence.location,
            lastSeen: presence.lastSeen,
            sessionId: presence.sessionId,
            deviceInfo: presence.deviceInfo,
          },
        };
      })
    );

    return activeUsers.filter(Boolean);
  },
});

export const setUserOffline = mutation({
  args: {
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return { success: false };

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return { success: false };

    const presence = await ctx.db
      .query("presence")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .unique();

    if (presence) {
      await ctx.db.delete(presence._id);
    }

    await ctx.db.patch(user._id, {
      onlineStatus: "offline",
      lastActive: Date.now(),
    });

    return { success: true };
  },
});

export const getPresenceBySession = query({
  args: {
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const presence = await ctx.db
      .query("presence")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .collect();

    return presence;
  },
});

export const cleanupInactivePresence = mutation({
  handler: async (ctx) => {
    const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
    
    const inactivePresence = await ctx.db
      .query("presence")
      .collect();

    const toDelete = inactivePresence.filter(p => p.lastSeen < tenMinutesAgo);

    for (const presence of toDelete) {
      await ctx.db.delete(presence._id);
      
      const user = await ctx.db.get(presence.userId);
      if (user) {
        await ctx.db.patch(user._id, {
          onlineStatus: "offline",
        });
      }
    }

    return { cleaned: toDelete.length };
  },
});