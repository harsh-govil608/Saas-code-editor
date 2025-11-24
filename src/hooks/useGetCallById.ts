import { Call, useStreamVideoClient } from "@stream-io/video-react-sdk";
import { useEffect, useState } from "react";

const useGetCallById = (id: string) => {
    const [call, setCall] = useState<Call>();
    const [isCallLoading, setIsCallLoading] = useState(true);
    const [isDemoMode, setIsDemoMode] = useState(false);
    const client = useStreamVideoClient();
    
    useEffect(() => {
        if (!client) {
            // No client means demo mode - no call object
            console.log("🎨 Creative Demo Mode - Meeting ID:", id);
            setCall(undefined);
            setIsDemoMode(true);
            setIsCallLoading(false);
            return;
        }
        
        const getCall = async () => {
            // Clear any previous skip flags
            localStorage.removeItem('skipStreamIO');
            
            try {
                console.log("Attempting to create/join call with ID:", id);
                console.log("Using API Key:", process.env.NEXT_PUBLIC_STREAM_API_KEY?.substring(0, 8) + "...");
                
                const call = client.call("default", id);
                await call.getOrCreate({
                    data: {
                        starts_at: new Date().toISOString(),
                        custom: {
                            description: "Meeting Room"
                        }
                    }
                });
                setCall(call);
                console.log("✅ Stream.io call ready - Video features enabled!");
            } catch (error: unknown) {
                setCall(undefined);
                setIsDemoMode(true);
                
                const errorMessage = error instanceof Error ? error.message : String(error);
                
                console.error("Stream.io Error Details:", {
                    message: errorMessage,
                    fullError: error
                });
                
                if (errorMessage.includes("video is not enabled") || errorMessage.includes("GetOrCreateCall failed")) {
                    console.log("🔴 Video features not enabled on this Stream.io account");
                    console.log("🔗 Please ensure video/audio is enabled in your Stream.io dashboard");
                } else if (errorMessage.includes("Unauthorized") || errorMessage.includes("401")) {
                    console.log("🔓 Authentication failed - check API credentials");
                } else {
                    console.log("⚠️ Stream.io connection failed - using demo mode");
                }
                
                console.log("🎨 Demo mode active - Video controls UI available without actual video");
            } finally {
                setIsCallLoading(false);
            }
        };
        getCall();
    }, [client, id]);
    return { call, isCallLoading, isDemoMode };
};
export default useGetCallById;