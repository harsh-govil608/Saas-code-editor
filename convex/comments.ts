import {mutation, query} from "./_generated/server";
import {v} from "convex/values";

//add a new comment
export const addComment= mutation({
    args:{
        interviewId: v.id("interviews"),
        content: v.string(),
        rating: v.number(),

    },
    handler:async(ctx, args)=>{
        const identity= await ctx.auth.getUserIdentity();
        if(!identity) throw new Error("Unauthorized");

        const commentId = await ctx.db.insert("comments",{
            interviewId: args.interviewId,
            content: args.content,
            rating: args.rating,
            interviewerId: identity.subject,
            timestamp: Date.now(),
            lineNumber: undefined,
            codeSnippet: undefined
        });

        // Keep interview.score in sync with the average interviewer rating (this field
        // existed in the schema but was never written by anything).
        const all = await ctx.db.query("comments")
            .withIndex("by_interview_id", (q)=>q.eq("interviewId", args.interviewId)).collect();
        const avg = all.reduce((sum, c)=> sum + c.rating, 0) / all.length;
        await ctx.db.patch(args.interviewId, { score: Math.round(avg * 10) / 10 });

        return commentId;
    }
});
export const getComments= query({
    args: { interviewId: v.id("interviews")},
    handler: async (ctx, args)=>{
        // Interview feedback is private to its participants (candidate + interviewers).
        const identity = await ctx.auth.getUserIdentity();
        if(!identity) return [];
        const interview = await ctx.db.get(args.interviewId);
        if(!interview) return [];
        const isParticipant =
            interview.candidateId === identity.subject ||
            interview.interviewerIds.includes(identity.subject);
        if(!isParticipant) return [];

        const comments = await ctx.db.query("comments").withIndex("by_interview_id", (q)=>q.eq("interviewId", args.interviewId)).collect();
        return comments;
    }
});

