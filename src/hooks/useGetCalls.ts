import { useUser } from "@clerk/nextjs";
import { Call, useStreamVideoClient } from "@stream-io/video-react-sdk";
import { useEffect, useState } from "react";

const useGetCalls=()=>{
    const {user}=useUser();
    const client=useStreamVideoClient();
    const [calls, setCalls]=useState<Call[]>([]);
    const [isLoading, setIsLoading]=useState(false);

    useEffect(()=>{
        const loadCalls=async()=>{
            // If no client or user, return empty calls (demo mode)
            if(!client || !user?.id) {
                setCalls([]);
                setIsLoading(false);
                return;
            }
            
            setIsLoading(true);
            try{
                console.log("Fetching calls from Stream.io...");
                const {calls}=await client.queryCalls({
                    sort: [{field: "starts_at", direction: -1}],
                    filter_conditions:{
                        starts_at:{ $exists: true},
                        $or: [
                            {created_by_user_id: user.id},
                            {members: {$in: [user.id]}}
                        ],
                    },
                });
                console.log(`Successfully fetched ${calls.length} calls`);
                setCalls(calls);
            }catch(error){
                // Handle Stream.io errors gracefully
                console.warn("Stream.io queryCalls error:", error);
                setCalls([]);
                
                // Check if it's a specific error type
                if (error instanceof Error) {
                    if (error.message.includes("Unauthorized") || error.message.includes("401")) {
                        console.error("Stream.io authentication failed. Please check your API credentials.");
                    } else if (error.message.includes("Network") || error.message.includes("fetch")) {
                        console.error("Network error connecting to Stream.io");
                    } else {
                        console.log("Stream.io not available - using demo mode");
                    }
                }
            }finally{
                setIsLoading(false);
            }
        };
        loadCalls();
    },[client, user?.id]);
    const now= new Date();
    const endedCalls=calls?.filter(({state: {startsAt, endedAt}}:Call)=>{
        return (startsAt && new Date(startsAt)<now) || !!endedAt;
    });
    const upcomingCalls=calls?.filter(({state: {startsAt}}:Call)=>{
        return startsAt && new Date(startsAt)>now
    });
    const liveCalls=calls?.filter(({state: {startsAt, endedAt}}:Call)=>{
        return startsAt && new Date(startsAt)<now && !endedAt;
    });
    return {calls, endedCalls, upcomingCalls, liveCalls, isLoading}
};
export default useGetCalls;