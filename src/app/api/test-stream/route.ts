import { NextResponse } from "next/server";
import { StreamClient } from "@stream-io/node-sdk";

export async function GET() {
    try {
        const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;
        const apiSecret = process.env.STREAM_SECRET_KEY;
        
        if (!apiKey || !apiSecret) {
            return NextResponse.json({
                success: false,
                error: "Stream.io credentials not configured",
                details: {
                    hasApiKey: !!apiKey,
                    hasApiSecret: !!apiSecret,
                    apiKeyPrefix: apiKey ? apiKey.substring(0, 8) + "..." : null
                }
            }, { status: 500 });
        }
        
        // Try to create a Stream client
        const streamClient = new StreamClient(apiKey, apiSecret);
        
        // Try to generate a test token
        const testToken = streamClient.generateUserToken({ user_id: "test-user" });
        
        return NextResponse.json({
            success: true,
            message: "Stream.io configuration is valid",
            details: {
                apiKeyPrefix: apiKey.substring(0, 8) + "...",
                tokenGenerated: !!testToken,
                tokenLength: testToken.length
            }
        });
    } catch (error) {
        console.error("Stream.io test failed:", error);
        return NextResponse.json({
            success: false,
            error: "Failed to connect to Stream.io",
            details: error instanceof Error ? error.message : "Unknown error"
        }, { status: 500 });
    }
}