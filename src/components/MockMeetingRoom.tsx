"use client";

import { useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Video, VideoOff, Mic, MicOff, Monitor, PhoneOff, Users } from "lucide-react";
import CodeEditor from "./CodeEditor";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "./ui/resizable";

export default function MockMeetingRoom({ meetingId }: { meetingId: string }) {
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showCopied, setShowCopied] = useState(false);
  
  const meetingLink = typeof window !== 'undefined' 
    ? `${window.location.origin}/meeting/${meetingId}`
    : '';
  
  const copyMeetingLink = () => {
    navigator.clipboard.writeText(meetingLink);
    setShowCopied(true);
    setTimeout(() => setShowCopied(false), 2000);
  };

  return (
    <div className="h-screen bg-background">
      <ResizablePanelGroup direction="horizontal" className="h-full">
        {/* Video Panel */}
        <ResizablePanel defaultSize={40} minSize={20}>
          <div className="h-full flex flex-col">
            {/* Header */}
            <div className="p-4 border-b">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  <span className="font-semibold">Meeting Room (Demo Mode)</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyMeetingLink}
                >
                  {showCopied ? "Copied!" : "Copy Meeting Link"}
                </Button>
              </div>
              <div className="text-xs text-muted-foreground">
                Meeting ID: {meetingId}
              </div>
            </div>

            {/* Video Area */}
            <div className="flex-1 p-4">
              <Card className="h-full bg-muted flex items-center justify-center">
                <div className="text-center p-6">
                  <Video className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-medium mb-2">Demo Meeting Room</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Video calling requires Stream.io to be configured.<br />
                    You can still use the collaborative code editor!
                  </p>
                  <div className="bg-background/50 rounded-lg p-3 text-xs">
                    <p className="font-medium mb-1">Share this meeting:</p>
                    <code className="text-xs break-all">{meetingLink}</code>
                  </div>
                </div>
              </Card>
            </div>

            {/* Controls */}
            <div className="p-4 border-t">
              <div className="flex items-center justify-center gap-2">
                <Button
                  variant={isCameraOn ? "secondary" : "destructive"}
                  size="icon"
                  onClick={() => setIsCameraOn(!isCameraOn)}
                >
                  {isCameraOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                </Button>
                
                <Button
                  variant={isMicOn ? "secondary" : "destructive"}
                  size="icon"
                  onClick={() => setIsMicOn(!isMicOn)}
                >
                  {isMicOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                </Button>
                
                <Button
                  variant={isScreenSharing ? "secondary" : "outline"}
                  size="icon"
                  onClick={() => setIsScreenSharing(!isScreenSharing)}
                >
                  <Monitor className="h-4 w-4" />
                </Button>
                
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => window.location.href = "/"}
                >
                  <PhoneOff className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle />

        {/* Code Editor Panel */}
        <ResizablePanel defaultSize={60}>
          <CodeEditor />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}