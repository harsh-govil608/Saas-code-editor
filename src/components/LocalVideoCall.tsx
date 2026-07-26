"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Monitor,
  MonitorOff,
  PhoneOff,
  Users,
  Settings
} from "lucide-react";
import { toast } from "react-hot-toast";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "./ui/resizable";
import RealtimeCollaborativeEditor from "./RealtimeCollaborativeEditor";
import { Id } from "@convex/_generated/dataModel";

interface LocalVideoCallProps {
  meetingId: string;
  onLeave?: () => void;
  // When this local/demo video fallback is used for a real interview, mount the
  // interview-linked collaborative editor alongside it so code collaboration works
  // even when Stream video isn't enabled.
  interviewId?: Id<"interviews">;
}

export default function LocalVideoCall({ meetingId, onLeave, interviewId }: LocalVideoCallProps) {
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const screenRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Get user media on component mount
    initializeMedia();
    
    return () => {
      // Cleanup streams on unmount
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (screenStream) {
        screenStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const initializeMedia = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      
      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      
      toast.success("Camera and microphone connected!");
    } catch (error) {
      console.error("Failed to get user media:", error);
      toast.error("Please allow camera and microphone access");
    }
  };

  const toggleCamera = () => {
    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsCameraOn(videoTrack.enabled);
        toast.success(videoTrack.enabled ? "Camera on" : "Camera off");
      }
    }
  };

  const toggleMic = () => {
    if (stream) {
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMicOn(audioTrack.enabled);
        toast.success(audioTrack.enabled ? "Microphone on" : "Microphone off");
      }
    }
  };

  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: false
        });
        
        setScreenStream(screenStream);
        setIsScreenSharing(true);
        
        if (screenRef.current) {
          screenRef.current.srcObject = screenStream;
        }
        
        // Listen for screen share end
        screenStream.getVideoTracks()[0].onended = () => {
          setIsScreenSharing(false);
          setScreenStream(null);
        };
        
        toast.success("Screen sharing started");
      } catch (error) {
        console.error("Failed to share screen:", error);
        toast.error("Screen sharing cancelled or failed");
      }
    } else {
      if (screenStream) {
        screenStream.getTracks().forEach(track => track.stop());
        setScreenStream(null);
        setIsScreenSharing(false);
        toast.success("Screen sharing stopped");
      }
    }
  };

  const handleLeave = () => {
    // Stop all tracks
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    if (screenStream) {
      screenStream.getTracks().forEach(track => track.stop());
    }
    
    onLeave?.();
    toast.success("Left the meeting");
  };

  const videoPanel = (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="border-b p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-semibold">Local Video Test</h2>
            <span className="text-sm text-muted-foreground">Meeting ID: {meetingId}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm">1 participant</span>
          </div>
        </div>
      </div>

      {/* Video Grid */}
      <div className="flex-1 p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
          {/* Main Video */}
          <Card className="relative overflow-hidden bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            {!isCameraOn && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                <div className="text-center">
                  <VideoOff className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-400">Camera is off</p>
                </div>
              </div>
            )}
            <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded">
              <span className="text-white text-sm">You</span>
            </div>
          </Card>

          {/* Screen Share */}
          {isScreenSharing && (
            <Card className="relative overflow-hidden bg-black">
              <video
                ref={screenRef}
                autoPlay
                playsInline
                className="w-full h-full object-contain"
              />
              <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded">
                <span className="text-white text-sm">Screen Share</span>
              </div>
            </Card>
          )}

          {/* Placeholder for other participants */}
          {!isScreenSharing && (
            <Card className="flex items-center justify-center bg-gray-900">
              <div className="text-center">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-400">Waiting for others to join</p>
                <p className="text-xs text-gray-500 mt-2">
                  Share this meeting ID: {meetingId}
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="border-t p-4">
        <div className="flex items-center justify-center gap-4">
          <Button
            variant={isMicOn ? "secondary" : "destructive"}
            size="lg"
            onClick={toggleMic}
            className="rounded-full"
          >
            {isMicOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
          </Button>

          <Button
            variant={isCameraOn ? "secondary" : "destructive"}
            size="lg"
            onClick={toggleCamera}
            className="rounded-full"
          >
            {isCameraOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
          </Button>

          <Button
            variant={isScreenSharing ? "default" : "secondary"}
            size="lg"
            onClick={toggleScreenShare}
            className="rounded-full"
          >
            {isScreenSharing ? <MonitorOff className="h-5 w-5" /> : <Monitor className="h-5 w-5" />}
          </Button>

          <Button
            variant="secondary"
            size="lg"
            className="rounded-full"
          >
            <Settings className="h-5 w-5" />
          </Button>

          <Button
            variant="destructive"
            size="lg"
            onClick={handleLeave}
            className="rounded-full"
          >
            <PhoneOff className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Status Bar */}
      <div className="bg-yellow-50 dark:bg-yellow-950 border-t px-4 py-2">
        <p className="text-xs text-center text-yellow-800 dark:text-yellow-200">
          ⚠️ Demo video mode — local camera only (real multi-party video needs Stream credentials).
          {interviewId ? " Code collaboration is fully live." : ""}
        </p>
      </div>
    </div>
  );

  // In a real interview, show the live collaborative editor next to the local video so
  // the coding portion works even without Stream video enabled.
  if (interviewId) {
    return (
      <ResizablePanelGroup direction="horizontal" className="h-screen">
        <ResizablePanel defaultSize={45} minSize={25}>
          {videoPanel}
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={55} minSize={25}>
          <RealtimeCollaborativeEditor interviewId={interviewId} />
        </ResizablePanel>
      </ResizablePanelGroup>
    );
  }

  return <div className="h-screen">{videoPanel}</div>;
}