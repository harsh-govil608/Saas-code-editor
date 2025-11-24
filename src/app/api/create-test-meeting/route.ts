import { NextResponse } from "next/server";
import { StreamClient } from "@stream-io/node-sdk";
import { currentUser } from "@clerk/nextjs/server";

export async function GET() {
    try {
        const user = await currentUser();
        if (!user) {
            return NextResponse.json({
                success: false,
                error: "User not authenticated"
            }, { status: 401 });
        }

        const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;
        const apiSecret = process.env.STREAM_SECRET_KEY;
        
        if (!apiKey || !apiSecret) {
            return NextResponse.json({
                success: false,
                error: "Stream.io credentials not configured"
            }, { status: 500 });
        }
        
        // Create Stream client
        const streamClient = new StreamClient(apiKey, apiSecret);
        
        // Create a test meeting with ID "test-meeting-123"
        const callType = 'default';
        const callId = 'test-meeting-123';
        
        // Create the call on Stream.io backend
        const call = streamClient.video.call(callType, callId);
        
        await call.getOrCreate({
            data: {
                created_by_id: user.id,
                settings_override: {
                    screensharing: {
                        enabled: true,
                        access_request_enabled: false
                    },
                    recording: {
                        mode: 'disabled'
                    },
                    broadcasting: {
                        enabled: false
                    }
                }
            }
        });
        
        // Generate user token
        const token = streamClient.generateUserToken({ user_id: user.id });
        
        return NextResponse.json({
            success: true,
            message: "Test meeting created successfully",
            meetingId: callId,
            meetingUrl: `/meeting/${callId}`,
            token: token,
            instructions: "Go to the meetingUrl to join the test meeting with full video/audio/screenshare capabilities"
        });
    } catch (error) {
        console.error("Failed to create test meeting:", error);
        return NextResponse.json({
            success: false,
            error: "Failed to create test meeting",
            details: error instanceof Error ? error.message : "Unknown error"
        }, { status: 500 });
    }
}