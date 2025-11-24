"use server";
import { currentUser } from "@clerk/nextjs/server"
import {StreamClient} from "@stream-io/node-sdk";

export const streamTokenProvider=async()=>{
    const user=await currentUser();
    if(!user) throw new Error("User not authenticated");
    
    const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;
    const apiSecret = process.env.STREAM_SECRET_KEY;
    
    if (!apiKey || !apiSecret) {
        console.error("Stream.io credentials missing:", {
            hasApiKey: !!apiKey,
            hasApiSecret: !!apiSecret
        });
        throw new Error("Stream.io credentials not configured");
    }
    
    try {
        console.log("Generating Stream.io token for user:", user.id);
        const streamClient=new StreamClient(apiKey, apiSecret);
        const token = streamClient.generateUserToken({ user_id: user.id });
        console.log("Stream.io token generated successfully");
        return token;
    } catch (error) {
        console.error("Failed to generate Stream.io token:", error);
        throw error;
    }
}