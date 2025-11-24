import {useRouter} from "next/navigation";
import { useStreamVideoClient } from "@stream-io/video-react-sdk";
import toast from "react-hot-toast";

const useMeetingActions = () => {
    const router=useRouter();
    const client=useStreamVideoClient();
    
    const createInstantMeeting=async()=>{
        // If Stream client is not available, use demo mode
        if(!client) {
            const demoId = crypto.randomUUID();
            router.push(`/meeting/${demoId}`);
            toast.success("Demo meeting created (Stream.io not connected)");
            return;
        }
        
        try{
            const id=crypto.randomUUID();
            const call=client.call("default",id);
            await call.getOrCreate({
                data:{
                    starts_at: new Date().toISOString(),
                    custom:{
                        description: "Instant Meeting"
                    },
                },
            });
            router.push(`/meeting/${call.id}`);
            toast.success("Meeting created");
        }catch(error: unknown){
            console.error("Stream.io error:", error);
            // Fallback to demo mode if Stream.io fails
            if(error instanceof Error && error.message.includes("video is not enabled")) {
                const demoId = crypto.randomUUID();
                router.push(`/meeting/${demoId}`);
                toast.success("Demo meeting created (video not enabled)");
            } else {
                toast.error("Failed to create meeting");
            }
        }
    };
    
    const joinMeeting=(callId:string)=>{
        if(!callId) {
            toast.error("Please enter a meeting ID");
            return;
        }
        // Navigate to meeting room regardless of Stream client status
        router.push(`/meeting/${callId}`);
        toast.success("Joining meeting...");
    };
    
    return { createInstantMeeting,joinMeeting };
}
export default useMeetingActions