import {mutation, query} from "./_generated/server";
import {v} from "convex/values";
import { internal } from "./_generated/api";

export const getAllInterviews=query({
    handler: async(ctx)=>{
        const identity= await ctx.auth.getUserIdentity();
        if(!identity) throw new Error("Unauthorized");

        const interviews= await ctx.db.query("interviews").collect();
        return interviews;
    }
});
export const getMyInterviews=query({
    handler: async(ctx)=>{
        const identity= await ctx.auth.getUserIdentity();
        if(!identity) return [];

        const interviews= await ctx.db.query("interviews").withIndex("by_candidate_id",(q)=>q.eq("candidateId", identity.subject)).collect();
        return interviews!;

    }
});
export const getInterviewByStreamCallId=query({
    args: { streamCallId: v.string()},
    handler: async(ctx, args)=>{
        return await ctx.db.query("interviews").withIndex("by_stream_call_id",(q)=>q.eq("streamCallId",args.streamCallId)).first();
    }
});
export const createInterview= mutation({
    args:{
        title: v.string(),
        description:v.optional(v.string()),
        startTime:v.number(),
        status: v.string(),
        streamCallId: v.string(),
        candidateId: v.string(),
        interviewerIds: v.array(v.string()),
    },
    handler: async(ctx,args)=>{
        const identity= await ctx.auth.getUserIdentity();
        if(!identity) throw new Error("Unauthorized");

        // Only interviewers may schedule interviews.
        const caller = await ctx.db.query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject)).unique();
        if (caller?.role !== "interviewer") {
            throw new Error("Only interviewers can schedule interviews.");
        }

        // Enforce the candidate's per-plan monthly interview cap (free: 3, pro: 50,
        // enterprise: unlimited). candidateId is a Clerk id string, matching by_candidate_id.
        const candidate = await ctx.db.query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.candidateId)).unique();
        if (candidate) {
            const plan = candidate.subscription?.plan || "free";
            const maxInterviews = { free: 3, pro: 50, enterprise: -1 }[plan];
            if (maxInterviews !== -1) {
                const now = new Date();
                const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
                const existing = await ctx.db.query("interviews")
                    .withIndex("by_candidate_id", (q) => q.eq("candidateId", args.candidateId)).collect();
                const monthly = existing.filter((i) => i.startTime >= startOfMonth).length;
                if (monthly >= maxInterviews) {
                    throw new Error(`Interview limit reached for the ${plan} plan (${maxInterviews}/month). Upgrade to schedule more.`);
                }
            }
        }

        const interviewId = await ctx.db.insert("interviews",{
            ...args,
        });

        // Actually schedule the reminder/notification jobs for this interview (this was
        // previously defined but never invoked, so reminders never fired).
        await ctx.scheduler.runAfter(0, internal.notifications._scheduleInterviewReminders, {
            interviewId,
        });

        return interviewId;
    }
});
export const updateInterviewStatus=mutation({
    args:{
        id:v.id("interviews"),
        status: v.string(),
    },
    handler: async(ctx, args)=>{
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthorized");

        const interview = await ctx.db.get(args.id);
        if (!interview) throw new Error("Interview not found");

        const isParticipant =
            interview.candidateId === identity.subject ||
            interview.interviewerIds.includes(identity.subject);
        if (!isParticipant) throw new Error("Forbidden");

        return await ctx.db.patch(args.id,{
            status: args.status,
            ...(args.status === "completed" ? { endTime: Date.now()} : {})
        });
    },
});