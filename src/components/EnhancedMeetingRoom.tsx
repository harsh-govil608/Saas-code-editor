"use client";

import React, { useState, useEffect, useRef } from 'react';
import { 
  CallingState, 
  CallParticipantsList, 
  PaginatedGridLayout, 
  SpeakerLayout,
  useCallStateHooks,
  useCall,
  ParticipantView,
  StreamVideoParticipant
} from "@stream-io/video-react-sdk";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "./ui/resizable";
import CodeEditor from "./CodeEditor";
import RealtimeCollaborativeEditor from "./RealtimeCollaborativeEditor";
import { Id } from "@convex/_generated/dataModel";
import CustomCallControls from "./CustomCallControls";
import { toast } from 'react-hot-toast';
import { 
  Users, 
  LayoutGrid, 
  Maximize2, 
  Minimize2,
  UserPlus,
  Share2,
  MessageSquare,
  Hand,
  Mic,
  MicOff,
  Video,
  VideoOff,
  ScreenShare,
  ScreenShareOff,
  PhoneOff,
  Settings,
  MoreVertical,
  Copy,
  ExternalLink,
  AlertCircle,
  Loader2,
  Monitor,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX
} from "lucide-react";
import { useRouter } from "next/navigation";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator 
} from "@/components/ui/dropdown-menu";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";

interface EnhancedMeetingRoomProps {
  enableCodeEditor?: boolean;
  interviewMode?: boolean;
  maxParticipants?: number;
  interviewId?: Id<"interviews">;
}

export default function EnhancedMeetingRoom({
  enableCodeEditor = true,
  interviewMode = false,
  maxParticipants = 100,
  interviewId,
}: EnhancedMeetingRoomProps) {
  const router = useRouter();
  const call = useCall();
  const { 
    useCallCallingState,
    useParticipants,
    useLocalParticipant,
    useCallSession,
    useDominantSpeaker,
    useHasOngoingScreenShare
  } = useCallStateHooks();

  const callingState = useCallCallingState();
  const participants = useParticipants();
  const localParticipant = useLocalParticipant();
  const session = useCallSession();
  const dominantSpeaker = useDominantSpeaker();
  const hasScreenShare = useHasOngoingScreenShare();

  // State management
  const [layout, setLayout] = useState<"grid" | "speaker" | "sidebar">('grid');
  const [showParticipants, setShowParticipants] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [raisedHands, setRaisedHands] = useState<Set<string>>(new Set());
  const [messages, setMessages] = useState<Array<{id: string; user: string; text: string; time: string}>>([]);
  const [messageInput, setMessageInput] = useState('');
  const [inviteLink, setInviteLink] = useState('');
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [pinnedParticipants, setPinnedParticipants] = useState<Set<string>>(new Set());
  const [mutedParticipants, setMutedParticipants] = useState<Set<string>>(new Set());
  // Drives a live-ticking call timer (previously the elapsed time only updated when
  // the component happened to re-render for another reason).
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // Generate invite link
  useEffect(() => {
    if (call) {
      const link = `${window.location.origin}/meeting/${call.id}`;
      setInviteLink(link);
    }
  }, [call]);

  // Handle participant limit
  useEffect(() => {
    if (participants.length > maxParticipants) {
      toast.error(`Meeting is limited to ${maxParticipants} participants`);
    }
  }, [participants.length, maxParticipants]);

  const handleRaiseHand = (participantId: string) => {
    setRaisedHands(prev => {
      const next = new Set(prev);
      if (next.has(participantId)) {
        next.delete(participantId);
        toast.success('Hand lowered');
      } else {
        next.add(participantId);
        toast.success('Hand raised');
      }
      return next;
    });
  };

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    
    const newMessage = {
      id: Date.now().toString(),
      user: localParticipant?.name || 'You',
      text: messageInput,
      time: new Date().toLocaleTimeString()
    };
    
    setMessages(prev => [...prev, newMessage]);
    setMessageInput('');
    
    // Broadcast message to other participants (would need WebSocket/Stream Chat integration)
    toast.success('Message sent');
  };

  const handleInviteParticipants = () => {
    navigator.clipboard.writeText(inviteLink);
    toast.success('Meeting link copied to clipboard!');
    setShowInviteDialog(false);
  };

  const handlePinParticipant = (participantId: string) => {
    setPinnedParticipants(prev => {
      const next = new Set(prev);
      if (next.has(participantId)) {
        next.delete(participantId);
        toast.success('Participant unpinned');
      } else {
        next.add(participantId);
        toast.success('Participant pinned');
      }
      return next;
    });
  };

  const handleMuteParticipant = (participantId: string) => {
    setMutedParticipants(prev => {
      const next = new Set(prev);
      if (next.has(participantId)) {
        next.delete(participantId);
        toast.success('Participant unmuted');
      } else {
        next.add(participantId);
        toast.success('Participant muted');
      }
      return next;
    });
  };

  const handleRemoveParticipant = async (participantId: string) => {
    // This would require admin privileges
    toast.error('Removing participant requires host privileges');
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Loading state
  if (callingState !== CallingState.JOINED) {
    return (
      <div className="h-screen flex flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin mb-4" />
        <p className="text-lg font-medium">Joining meeting...</p>
        <p className="text-sm text-muted-foreground mt-2">
          Preparing your camera and microphone
        </p>
      </div>
    );
  }

  // Render participant grid
  const renderParticipantGrid = () => {
    const sortedParticipants = [...participants].sort((a, b) => {
      // Pinned participants first
      if (pinnedParticipants.has(a.sessionId) && !pinnedParticipants.has(b.sessionId)) return -1;
      if (!pinnedParticipants.has(a.sessionId) && pinnedParticipants.has(b.sessionId)) return 1;
      // Then by dominant speaker
      if (dominantSpeaker?.sessionId === a.sessionId) return -1;
      if (dominantSpeaker?.sessionId === b.sessionId) return 1;
      return 0;
    });

    if (layout === 'grid') {
      return <PaginatedGridLayout />;
    } else if (layout === 'speaker') {
      return <SpeakerLayout participantsBarPosition="bottom" />;
    } else {
      // Custom sidebar layout
      return (
        <div className="flex h-full">
          <div className="flex-1 p-4">
            {dominantSpeaker && (
              <ParticipantView participant={dominantSpeaker} />
            )}
          </div>
          <div className="w-64 bg-background/95 border-l p-2 overflow-y-auto">
            <div className="space-y-2">
              {sortedParticipants.filter(p => p.sessionId !== dominantSpeaker?.sessionId).map(participant => (
                <div key={participant.sessionId} className="relative aspect-video">
                  <ParticipantView participant={participant} />
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }
  };

  return (
    <div className={`h-[calc(100vh-4rem-1px)] ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={enableCodeEditor ? 50 : 100} minSize={25} maxSize={100}>
          <div className="relative h-full bg-black">
            {/* Video Grid */}
            <div className="absolute inset-0">
              {renderParticipantGrid()}
              
              {/* Screen Share Indicator */}
              {hasScreenShare && (
                <div className="absolute top-4 left-4 z-20">
                  <Badge variant="default" className="animate-pulse">
                    <Monitor className="mr-2 h-3 w-3" />
                    Screen Sharing Active
                  </Badge>
                </div>
              )}

              {/* Raised Hands */}
              {raisedHands.size > 0 && (
                <div className="absolute top-4 right-4 z-20 space-y-2">
                  {Array.from(raisedHands).map(id => {
                    const participant = participants.find(p => p.sessionId === id);
                    return (
                      <Badge key={id} variant="secondary" className="animate-bounce">
                        <Hand className="mr-2 h-3 w-3" />
                        {participant?.name || 'Participant'} raised hand
                      </Badge>
                    );
                  })}
                </div>
              )}

              {/* Participants Panel */}
              {showParticipants && (
                <div className="absolute right-0 top-0 h-full w-80 bg-background/95 backdrop-blur border-l z-30">
                  <div className="p-4 border-b">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">Participants ({participants.length})</h3>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setShowParticipants(false)}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <ScrollArea className="h-[calc(100%-4rem)]">
                    <div className="p-4 space-y-3">
                      {participants.map(participant => (
                        <div key={participant.sessionId} className="flex items-center justify-between p-2 rounded-lg hover:bg-accent">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={participant.image} />
                              <AvatarFallback>
                                {participant.name?.charAt(0) || 'U'}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium">
                                {participant.name || 'Unknown'}
                                {participant.sessionId === localParticipant?.sessionId && ' (You)'}
                              </p>
                              <div className="flex gap-1">
                                {pinnedParticipants.has(participant.sessionId) && (
                                  <Badge variant="secondary" className="text-xs">Pinned</Badge>
                                )}
                                {raisedHands.has(participant.sessionId) && (
                                  <Badge variant="secondary" className="text-xs">✋</Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 w-8 p-0"
                              onClick={() => handlePinParticipant(participant.sessionId)}
                            >
                              📌
                            </Button>
                            {participant.sessionId !== localParticipant?.sessionId && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                  <DropdownMenuItem onClick={() => handleMuteParticipant(participant.sessionId)}>
                                    {mutedParticipants.has(participant.sessionId) ? 'Unmute' : 'Mute'}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleRemoveParticipant(participant.sessionId)}>
                                    Remove from call
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              )}

              {/* Chat Panel */}
              {showChat && (
                <div className="absolute left-0 top-0 h-full w-80 bg-background/95 backdrop-blur border-r z-30">
                  <div className="p-4 border-b">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">Meeting Chat</h3>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setShowChat(false)}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <ScrollArea className="h-[calc(100%-8rem)]">
                    <div className="p-4 space-y-3">
                      {messages.map(msg => (
                        <div key={msg.id} className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{msg.user}</span>
                            <span className="text-xs text-muted-foreground">{msg.time}</span>
                          </div>
                          <p className="text-sm">{msg.text}</p>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                  <div className="p-4 border-t">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Type a message..."
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                      />
                      <Button size="sm" onClick={handleSendMessage}>Send</Button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Controls Bar */}
            <div className="absolute bottom-0 left-0 right-0 bg-background/95 backdrop-blur border-t">
              <div className="p-4">
                <div className="flex items-center justify-between">
                  {/* Left Controls */}
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">
                      {participants.length}/{maxParticipants} participants
                    </Badge>
                    {(session?.live_started_at || session?.started_at) && (() => {
                      const startedAt = session.live_started_at || session.started_at!;
                      const secondsElapsed = Math.max(
                        0,
                        Math.floor((now - new Date(startedAt).getTime()) / 1000)
                      );
                      return (
                        <Badge variant="outline">
                          {Math.floor(secondsElapsed / 60)}:{(secondsElapsed % 60).toString().padStart(2, '0')}
                        </Badge>
                      );
                    })()}
                  </div>

                  {/* Center Controls */}
                  <div className="flex items-center gap-2">
                    <CustomCallControls onLeave={() => router.push('/')} />
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRaiseHand(localParticipant?.sessionId || '')}
                      className={raisedHands.has(localParticipant?.sessionId || '') ? 'bg-yellow-500/20' : ''}
                    >
                      <Hand className="h-4 w-4" />
                    </Button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="sm" variant="outline">
                          <LayoutGrid className="h-4 w-4 mr-2" />
                          Layout
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => setLayout("grid")}>
                          Grid View
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setLayout("speaker")}>
                          Speaker View
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setLayout("sidebar")}>
                          Sidebar View
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {/* Right Controls */}
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowChat(!showChat)}
                    >
                      <MessageSquare className="h-4 w-4" />
                      {messages.length > 0 && (
                        <Badge variant="destructive" className="ml-1 h-4 px-1 text-xs">
                          {messages.length}
                        </Badge>
                      )}
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowParticipants(!showParticipants)}
                    >
                      <Users className="h-4 w-4" />
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleInviteParticipants}
                    >
                      <UserPlus className="h-4 w-4" />
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={toggleFullscreen}
                    >
                      {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                    </Button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="sm" variant="outline">
                          <Settings className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => navigator.clipboard.writeText(inviteLink)}>
                          <Copy className="mr-2 h-4 w-4" />
                          Copy invite link
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => window.open(inviteLink, '_blank')}>
                          <ExternalLink className="mr-2 h-4 w-4" />
                          Open in new tab
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                          <Settings className="mr-2 h-4 w-4" />
                          Meeting settings
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ResizablePanel>

        {enableCodeEditor && (
          <>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={50} minSize={25}>
              {/* In a real interview, mount the interview-linked real-time collaborative
                  editor so both parties share ONE persisted code session. Fall back to
                  the standalone practice editor when there's no interview context. */}
              {interviewId ? (
                <RealtimeCollaborativeEditor interviewId={interviewId} />
              ) : (
                <CodeEditor />
              )}
            </ResizablePanel>
          </>
        )}
      </ResizablePanelGroup>
    </div>
  );
}