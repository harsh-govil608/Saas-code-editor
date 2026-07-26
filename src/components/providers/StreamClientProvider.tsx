"use client";
import { ReactNode, useEffect, useState } from "react";
import { StreamVideoClient, StreamVideo } from "@stream-io/video-react-sdk";
import { useUser } from "@clerk/nextjs";
import LoaderUI from "../LoaderUI";
import { streamTokenProvider } from "@/actions/stream.actions";

// Custom logger for the Stream client.
// When the Stream app has no "Video & Audio" product enabled, the coordinator
// rejects `queryCalls` (POST /calls). useGetCalls already catches that rejection
// and falls back to demo mode, but the SDK still logs its own console.error,
// which Next.js 15's dev overlay surfaces as a red "Console Error". We drop that
// one expected message here and pass everything else through untouched.
const streamLogger = (
  logLevel: string,
  message: string,
  ...args: unknown[]
) => {
  const text = typeof message === "string" ? message : "";
  const isExpectedCallsError =
    logLevel === "error" && text.includes("client:post") && text.includes("/calls");
  if (isExpectedCallsError) return;

  if (logLevel === "error") console.error(message, ...args);
  else if (logLevel === "warn") console.warn(message, ...args);
  else if (logLevel === "info") console.info(message, ...args);
  // trace/debug are intentionally dropped to keep the console quiet
};

const StreamVideoProvider = ({ children }: { children: ReactNode }) => {
  const [streamVideoClient, setStreamVideoClient] = useState<StreamVideoClient | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const { user, isLoaded } = useUser();

  useEffect(() => {
    if (!isLoaded || !user) {
      setIsInitializing(false);
      return;
    }

    const initClient = async () => {
      try {
        const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;
        
        if (!apiKey) {
          console.warn("Stream.io API key not found. Running in demo mode.");
          setStreamVideoClient(null);
          setIsInitializing(false);
          return;
        }

        console.log("Initializing Stream.io client with API key:", apiKey.substring(0, 8) + "...");
        
        const client = StreamVideoClient.getOrCreateInstance({
          apiKey: apiKey,
          user: {
            id: user.id,
            name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.id,
            image: user.imageUrl,
          },
          options: {
            logLevel: "warn",
            logger: streamLogger,
          },
          tokenProvider: async () => {
            try {
              // Use API endpoint for more reliable token generation
              const response = await fetch('/api/stream-token');
              if (!response.ok) {
                throw new Error('Failed to get token');
              }
              const data = await response.json();
              
              if (data.demo) {
                console.log("📝 Running in demo mode - video features may be limited");
                // Don't return demo token to Stream SDK, let it fail gracefully
                throw new Error("Demo mode - no real token");
              }
              
              return data.token;
            } catch (error) {
              console.error("Token provider failed:", error);
              // Try server action as fallback
              try {
                return await streamTokenProvider();
              } catch (fallbackError) {
                console.error("Fallback token provider also failed:", fallbackError);
                throw fallbackError;
              }
            }
          },
        });

        console.log("✅ Stream.io client initialized");
        setStreamVideoClient(client);
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : "";
        if (errorMessage.includes("video is not enabled") || errorMessage.includes("video features")) {
          console.log("🎨 Creative Mode: Running without video features (perfect for showcasing UI/UX)");
        } else if (errorMessage) {
          console.warn("Stream.io setup:", errorMessage.substring(0, 50));
        }
        console.log("✨ Demo mode activated - all creative features available!");
        setStreamVideoClient(null);
      } finally {
        setIsInitializing(false);
      }
    };

    initClient();
  }, [isLoaded, user]);

  if (isInitializing) return <LoaderUI />;
  
  // If no client, render children without Stream provider (demo mode)
  if (!streamVideoClient) return <>{children}</>;

  return <StreamVideo client={streamVideoClient}>{children}</StreamVideo>;
};

export default StreamVideoProvider;
