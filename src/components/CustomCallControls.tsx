"use client";

import {
  DeviceSettings,
  useCall,
  useCallStateHooks,
  ToggleAudioPublishingButton,
  ToggleVideoPublishingButton,
  CallingState,
} from "@stream-io/video-react-sdk";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Monitor,
  MonitorOff,
  Settings,
  PhoneOff,
} from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import { cn } from "@/lib/utils";

interface CustomCallControlsProps {
  onLeave?: () => void;
}

export default function CustomCallControls({ onLeave }: CustomCallControlsProps) {
  const call = useCall();
  const { useCallCallingState, useLocalParticipant } = useCallStateHooks();
  const callingState = useCallCallingState();
  const localParticipant = useLocalParticipant();
  
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Check if user is publishing screen
  useEffect(() => {
    if (localParticipant) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const screenShareTrack = localParticipant.publishedTracks.includes("screenShare" as any);
      setIsScreenSharing(screenShareTrack);
    }
  }, [localParticipant]);

  const toggleScreenShare = async () => {
    if (!call) return;
    
    try {
      if (isScreenSharing) {
        await call.screenShare.disable();
        setIsScreenSharing(false);
      } else {
        await call.screenShare.enable();
        setIsScreenSharing(true);
      }
    } catch (error) {
      console.error("Error toggling screen share:", error);
    }
  };

  const handleLeaveCall = async () => {
    if (!call) return;
    
    try {
      // Stop screen sharing if active
      if (isScreenSharing) {
        await call.screenShare.disable();
      }
      
      // Leave the call
      await call.leave();
      
      // Call the onLeave callback
      if (onLeave) {
        onLeave();
      }
    } catch (error) {
      console.error("Error leaving call:", error);
    }
  };

  if (callingState !== CallingState.JOINED) {
    return null;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const isMuted = localParticipant?.audioStream === undefined || !localParticipant.publishedTracks.includes('audio' as any);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const isVideoOff = localParticipant?.videoStream === undefined || !localParticipant.publishedTracks.includes('video' as any);

  return (
    <TooltipProvider>
      <div className="flex items-center gap-2 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 rounded-lg p-2 shadow-lg">
        {/* Audio Toggle */}
        <Tooltip>
          <TooltipTrigger asChild>
            <div>
              <div className="hidden">
                <ToggleAudioPublishingButton />
              </div>
              <Button
                variant={isMuted ? "destructive" : "secondary"}
                size="icon"
                className="size-10"
                onClick={() => {
                  const button = document.querySelector('[data-testid="toggle-audio-publishing-button"]') as HTMLButtonElement;
                  if (button) button.click();
                }}
              >
                {isMuted ? <MicOff className="size-4" /> : <Mic className="size-4" />}
              </Button>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>{isMuted ? "Unmute" : "Mute"}</p>
          </TooltipContent>
        </Tooltip>

        {/* Video Toggle */}
        <Tooltip>
          <TooltipTrigger asChild>
            <div>
              <div className="hidden">
                <ToggleVideoPublishingButton />
              </div>
              <Button
                variant={isVideoOff ? "destructive" : "secondary"}
                size="icon"
                className="size-10"
                onClick={() => {
                  const button = document.querySelector('[data-testid="toggle-video-publishing-button"]') as HTMLButtonElement;
                  if (button) button.click();
                }}
              >
                {isVideoOff ? <VideoOff className="size-4" /> : <Video className="size-4" />}
              </Button>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>{isVideoOff ? "Turn on camera" : "Turn off camera"}</p>
          </TooltipContent>
        </Tooltip>

        {/* Screen Share Toggle */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={isScreenSharing ? "default" : "secondary"}
              size="icon"
              className={cn(
                "size-10",
                isScreenSharing && "bg-blue-600 hover:bg-blue-700"
              )}
              onClick={toggleScreenShare}
            >
              {isScreenSharing ? (
                <Monitor className="size-4" />
              ) : (
                <MonitorOff className="size-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>{isScreenSharing ? "Stop sharing" : "Share screen"}</p>
          </TooltipContent>
        </Tooltip>

        {/* Settings Dropdown */}
        <DropdownMenu open={showSettings} onOpenChange={setShowSettings}>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="size-10">
                  <Settings className="size-4" />
                </Button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent>
              <p>Settings</p>
            </TooltipContent>
          </Tooltip>
          <DropdownMenuContent className="w-[320px]">
            <div className="p-4">
              <h3 className="font-semibold mb-4">Device Settings</h3>
              <DeviceSettings />
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Leave Call Button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="destructive"
              size="icon"
              className="size-10 ml-2"
              onClick={handleLeaveCall}
            >
              <PhoneOff className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Leave call</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}