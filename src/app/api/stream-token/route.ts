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
      return NextResponse.json(
        { error: "Stream.io credentials not configured" },
        { status: 503 }
      );
    }

    try {
      const streamClient = new StreamClient(apiKey, apiSecret);
      const token = streamClient.generateUserToken({ user_id: user.id });
      return NextResponse.json({ token, userId: user.id });
    } catch (error) {
      console.error("Stream.io token generation failed:", error);
      return NextResponse.json(
        { error: "Failed to generate Stream.io token" },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}