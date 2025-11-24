"use client"
import LoaderUI from "@/components/LoaderUI";
import MeetingRoom from "@/components/MeetingRoom";
import EnhancedMeetingRoom from "@/components/EnhancedMeetingRoom";
import MeetingSetUp from "@/components/MeetingSetUp";
import MockMeetingRoom from "@/components/MockMeetingRoom";
import LocalVideoCall from "@/components/LocalVideoCall";
import useGetCallById from "@/hooks/useGetCallById";
import {useUser} from "@clerk/nextjs";
import { StreamCall, StreamTheme } from "@stream-io/video-react-sdk";
import { useParams } from "next/navigation";
import { useState } from "react";

function MeetingPage() {
    const {id}=useParams();
    const callId = typeof id === "string" ? id : "";
    const {isLoaded}=useUser();
    const {call,isCallLoading}=useGetCallById(callId);
    const [isSetupComplete,setIsSetupComplete]=useState(false);
    
    if(!isLoaded || isCallLoading) return <LoaderUI/>
    
    // If no call is found or Stream.io is not configured, use local video
    if(!call){
        // Use LocalVideoCall for actual camera/mic functionality
        return <LocalVideoCall meetingId={callId} onLeave={() => window.location.href = '/'} />
    }
    
    return <StreamCall call={call}>
        <StreamTheme>
            {!isSetupComplete ? (
                <MeetingSetUp onSetupComplete={()=>setIsSetupComplete(true)}/>
            ):(
                <EnhancedMeetingRoom enableCodeEditor={true} interviewMode={false} maxParticipants={50}/>
            )}
        </StreamTheme>
    </StreamCall>
}

export default MeetingPage;
