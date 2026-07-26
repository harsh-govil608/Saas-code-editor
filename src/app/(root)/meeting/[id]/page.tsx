"use client"
import LoaderUI from "@/components/LoaderUI";
import EnhancedMeetingRoom from "@/components/EnhancedMeetingRoom";
import MeetingSetUp from "@/components/MeetingSetUp";
import LocalVideoCall from "@/components/LocalVideoCall";
import useGetCallById from "@/hooks/useGetCallById";
import {useUser} from "@clerk/nextjs";
import { StreamCall, StreamTheme } from "@stream-io/video-react-sdk";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";

function MeetingPage() {
    const {id}=useParams();
    const callId = typeof id === "string" ? id : "";
    const {isLoaded}=useUser();
    const {call,isCallLoading}=useGetCallById(callId);
    const [isSetupComplete,setIsSetupComplete]=useState(false);

    // Resolve the Convex interview for this Stream call so the meeting can mount the
    // interview-linked collaborative code session (not a throwaway static editor).
    const interview = useQuery(
        api.interviews.getInterviewByStreamCallId,
        callId ? { streamCallId: callId } : "skip"
    );

    if(!isLoaded || isCallLoading) return <LoaderUI/>
    
    // If no call is found or Stream.io is not configured, use local video — and still
    // mount the interview-linked collaborative editor when this is a real interview.
    if(!call){
        return <LocalVideoCall meetingId={callId} interviewId={interview?._id} onLeave={() => window.location.href = '/'} />
    }
    
    return <StreamCall call={call}>
        <StreamTheme>
            {!isSetupComplete ? (
                <MeetingSetUp onSetupComplete={()=>setIsSetupComplete(true)}/>
            ):(
                <EnhancedMeetingRoom enableCodeEditor={true} interviewMode={false} maxParticipants={50} interviewId={interview?._id}/>
            )}
        </StreamTheme>
    </StreamCall>
}

export default MeetingPage;
