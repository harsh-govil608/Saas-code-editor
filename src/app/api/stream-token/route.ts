import { currentUser } from "@clerk/nextjs/server";
import { StreamClient } from "@stream-io/node-sdk";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const user = await currentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: "User not authenticated" },
        { status: 401 }
      );
    }

    const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;
    const apiSecret = process.env.STREAM_SECRET_KEY;

    if (!apiKey || !apiSecret) {
      console.error("Stream.io credentials missing");
      // Return a demo token for development
      return NextResponse.json({
        token: "demo-token",
        userId: user.id,
        demo: true
      });
    }

    try {
      const streamClient = new StreamClient(apiKey, apiSecret);
      const token = streamClient.generateUserToken({ user_id: user.id });
      
      return NextResponse.json({
        token,
        userId: user.id,
        demo: false
      });
    } catch (error) {
      console.error("Stream.io token generation failed:", error);
      // Return demo mode response
      return NextResponse.json({
        token: "demo-token",
        userId: user.id,
        demo: true,
        error: "Stream.io token generation failed"
      });
    }
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}