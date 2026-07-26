import { v } from "convex/values"
import {mutation, query, internalQuery} from "./_generated/server"
export const syncUser = mutation({
    args:{
        name: v.string(),
        email: v.string(),
        clerkId: v.string(),
        image: v.optional(v.string()),
    },
    handler: async(ctx, args)=>{
        const existingUser = await ctx.db.query("users")
        .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId)).first()

        if(existingUser) return

        return await ctx.db.insert("users",{
            ...args,
            role: "candidate"
        })

    },
});

export const getUsers=query({
    handler: async(ctx)=>{
        const identity= await ctx.auth.getUserIdentity();
        if(!identity) throw new Error("User is not authenticated");

        // Only interviewers may read the full user directory. Candidates get an
        // empty list (graceful — the consumers that need it are interviewer-only UIs).
        const caller = await ctx.db.query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject)).unique();
        if (caller?.role !== "interviewer") return [];

        const users= await ctx.db.query("users").collect();
        return users;
    },
});

// Self-service role selection. Previously users were always created as "candidate"
// with no way to become an interviewer, making the entire interviewer experience
// unreachable without editing the DB directly.
export const updateMyRole = mutation({
    args: { role: v.union(v.literal("candidate"), v.literal("interviewer")) },
    handler: async(ctx, args)=>{
        const identity = await ctx.auth.getUserIdentity();
        if(!identity) throw new Error("Not authenticated");
        const user = await ctx.db.query("users")
            .withIndex("by_clerk_id", (q)=>q.eq("clerkId", identity.subject)).unique();
        if(!user) throw new Error("User not found");
        await ctx.db.patch(user._id, { role: args.role });
        return { success: true, role: args.role };
    },
});

export const getUserByClerkId=query({
    args: {clerkId: v.string()},
    handler: async(ctx, args)=>{
        const user=await ctx.db.query("users").withIndex("by_clerk_id", (q)=>q.eq("clerkId",args.clerkId)).first();
        return user;
    },
});

export const _getUserByClerkId = internalQuery({
    args: {clerkId: v.string()},
    handler: async(ctx, args)=>{
        return await ctx.db.query("users").withIndex("by_clerk_id", (q)=>q.eq("clerkId",args.clerkId)).first();
    },
});

export const getCurrentUser = query({
    args: {},
    handler: async(ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if(!identity) return null;
        const user = await ctx.db.query("users").withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject)).unique();
        return user;
    }
});

export const getAllUsers = query({
    args: {},
    handler: async(ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Not authenticated");
        // Admin/analytics surface — interviewers only.
        const caller = await ctx.db.query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject)).unique();
        if (caller?.role !== "interviewer") return [];
        const users = await ctx.db.query("users").collect();
        return users;
    }
});