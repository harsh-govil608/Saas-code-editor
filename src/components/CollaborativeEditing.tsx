"use client";

import React, { useEffect, useState, useRef, useCallback } from 'react';
import Editor, { Monaco } from '@monaco-editor/react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  Circle, 
  MousePointer, 
  MessageSquare,
  Video,
  Mic,
  MicOff,
  VideoOff,
  Share2,
  Lock,
  Unlock
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Collaborator {
  id: string;
  name: string;
  color: string;
  cursor?: { line: number; column: number };
  selection?: { startLine: number; startColumn: number; endLine: number; endColumn: number };
  isTyping?: boolean;
  status: 'online' | 'idle' | 'offline';
}

interface CollaborativeEditingProps {
  roomId: string;
  code: string;
  language: string;
  onCodeChange: (code: string) => void;
  currentUserId: string;
}

export default function CollaborativeEditing({ 
  roomId, 
  code, 
  language, 
  onCodeChange,
  currentUserId 
}: CollaborativeEditingProps) {
  const [collaborators, setCollaborators] = useState<Collaborator[]>([
    {
      id: '1',
      name: 'Alice Johnson',
      color: '#FF6B6B',
      cursor: { line: 5, column: 10 },
      status: 'online',
      isTyping: true
    },
    {
      id: '2',
      name: 'Bob Smith',
      color: '#4ECDC4',
      cursor: { line: 12, column: 25 },
      status: 'online',
      isTyping: false
    },
    {
      id: '3',
      name: 'Carol White',
      color: '#95E77E',
      cursor: { line: 8, column: 15 },
      status: 'idle',
      isTyping: false
    }
  ]);

  const [isVoiceOn, setIsVoiceOn] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState<Array<{id: string; user: string; text: string; time: string}>>([]);
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const decorationsRef = useRef<string[]>([]);

  // Initialize cursor decorations
  const updateCursorDecorations = useCallback(() => {
    if (!editorRef.current || !monacoRef.current) return;

    const editor = editorRef.current;
    const monaco = monacoRef.current;

    // Remove old decorations
    decorationsRef.current = editor.deltaDecorations(
      decorationsRef.current,
      []
    );

    // Add new decorations for each collaborator
    const newDecorations = collaborators.flatMap(collaborator => {
      const decorations = [];

      // Cursor decoration
      if (collaborator.cursor) {
        decorations.push({
          range: new monaco.Range(
            collaborator.cursor.line,
            collaborator.cursor.column,
            collaborator.cursor.line,
            collaborator.cursor.column + 1
          ),
          options: {
            className: `cursor-decoration-${collaborator.id}`,
            beforeContentClassName: `cursor-before-${collaborator.id}`,
            afterContentClassName: `cursor-after-${collaborator.id}`,
            hoverMessage: { value: `${collaborator.name} ${collaborator.isTyping ? '(typing...)' : ''}` }
          }
        });

        // Selection decoration if exists
        if (collaborator.selection) {
          decorations.push({
            range: new monaco.Range(
              collaborator.selection.startLine,
              collaborator.selection.startColumn,
              collaborator.selection.endLine,
              collaborator.selection.endColumn
            ),
            options: {
              className: `selection-decoration-${collaborator.id}`,
              inlineClassName: `selection-inline-${collaborator.id}`,
              hoverMessage: { value: `Selected by ${collaborator.name}` }
            }
          });
        }
      }

      return decorations;
    });

    decorationsRef.current = editor.deltaDecorations([], newDecorations);
  }, [collaborators]);

  useEffect(() => {
    updateCursorDecorations();
  }, [collaborators, updateCursorDecorations]);

  // Simulate real-time cursor movements
  useEffect(() => {
    const interval = setInterval(() => {
      setCollaborators(prev => prev.map(collab => ({
        ...collab,
        cursor: collab.cursor ? {
          line: Math.max(1, collab.cursor.line + Math.floor(Math.random() * 3) - 1),
          column: Math.max(1, collab.cursor.column + Math.floor(Math.random() * 5) - 2)
        } : undefined,
        isTyping: Math.random() > 0.7
      })));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleEditorDidMount = (editor: any, monaco: Monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // Add custom CSS for cursor colors
    const styleSheet = document.createElement('style');
    styleSheet.innerHTML = collaborators.map(collab => `
      .cursor-before-${collab.id}::before {
        content: '';
        position: absolute;
        top: 0;
        left: -1px;
        width: 2px;
        height: 100%;
        background-color: ${collab.color};
        animation: blink 1s ease-in-out infinite;
      }
      .selection-inline-${collab.id} {
        background-color: ${collab.color}30;
      }
      @keyframes blink {
        0%, 50%, 100% { opacity: 1; }
        25%, 75% { opacity: 0.5; }
      }
    `).join('\n');
    document.head.appendChild(styleSheet);

    // Listen for cursor position changes
    editor.onDidChangeCursorPosition((e: any) => {
      // Broadcast cursor position to other users
      console.log('Cursor position changed:', e.position);
    });

    // Listen for selection changes
    editor.onDidChangeCursorSelection((e: any) => {
      // Broadcast selection to other users
      console.log('Selection changed:', e.selection);
    });
  };

  const handleCodeChange = (value: string | undefined) => {
    if (value !== undefined) {
      onCodeChange(value);
      // Broadcast code changes to other users
    }
  };

  const toggleVoice = () => {
    setIsVoiceOn(!isVoiceOn);
    toast.success(isVoiceOn ? 'Microphone muted' : 'Microphone unmuted');
  };

  const toggleVideo = () => {
    setIsVideoOn(!isVideoOn);
    toast.success(isVideoOn ? 'Video turned off' : 'Video turned on');
  };

  const toggleLock = () => {
    setIsLocked(!isLocked);
    toast.success(isLocked ? 'Editing unlocked' : 'Editing locked for others');
  };

  const shareSession = () => {
    navigator.clipboard.writeText(`${window.location.origin}/collaborate/${roomId}`);
    toast.success('Collaboration link copied!');
  };

  return (
    <div className="h-full flex flex-col">
      {/* Collaboration Header */}
      <div className="border-b px-4 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span className="font-medium">Live Collaboration</span>
              <Badge variant="secondary">{collaborators.length + 1} users</Badge>
            </div>
            
            {/* Active Collaborators */}
            <div className="flex -space-x-2">
              {collaborators.slice(0, 5).map(collab => (
                <div key={collab.id} className="relative">
                  <Avatar className="h-8 w-8 border-2 border-background">
                    <AvatarFallback style={{ backgroundColor: collab.color }}>
                      {collab.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background ${
                    collab.status === 'online' ? 'bg-green-500' : 
                    collab.status === 'idle' ? 'bg-yellow-500' : 'bg-gray-500'
                  }`} />
                </div>
              ))}
              {collaborators.length > 5 && (
                <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs">
                  +{collaborators.length - 5}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button size="sm" variant={isVoiceOn ? "default" : "outline"} onClick={toggleVoice}>
              {isVoiceOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
            </Button>
            <Button size="sm" variant={isVideoOn ? "default" : "outline"} onClick={toggleVideo}>
              {isVideoOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setShowChat(!showChat)}>
              <MessageSquare className="h-4 w-4" />
            </Button>
            <Button size="sm" variant={isLocked ? "destructive" : "outline"} onClick={toggleLock}>
              {isLocked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
            </Button>
            <Button size="sm" variant="outline" onClick={shareSession}>
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Editor with Cursors */}
      <div className="flex-1 relative">
        <Editor
          height="100%"
          language={language}
          value={code}
          onChange={handleCodeChange}
          onMount={handleEditorDidMount}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            readOnly: isLocked,
            wordWrap: 'on',
            automaticLayout: true,
            scrollBeyondLastLine: false,
            renderWhitespace: 'selection',
            cursorBlinking: 'smooth',
            smoothScrolling: true,
            contextmenu: true,
            columnSelection: true,
            folding: true,
            foldingHighlight: true,
            renderLineHighlight: 'all',
            occurrencesHighlight: 'singleFile'
          }}
        />

        {/* Live Typing Indicators */}
        <div className="absolute bottom-4 left-4 flex flex-col gap-1">
          {collaborators.filter(c => c.isTyping).map(collab => (
            <div key={collab.id} className="flex items-center gap-2 bg-background/90 px-2 py-1 rounded-md text-xs">
              <Circle className="h-2 w-2 fill-current" style={{ color: collab.color }} />
              <span>{collab.name} is typing...</span>
            </div>
          ))}
        </div>

        {/* Chat Panel */}
        {showChat && (
          <div className="absolute right-4 top-4 w-80 h-96 bg-background border rounded-lg shadow-lg flex flex-col">
            <div className="p-3 border-b font-medium">Team Chat</div>
            <div className="flex-1 overflow-auto p-3 space-y-2">
              {messages.map(msg => (
                <div key={msg.id} className="text-sm">
                  <div className="font-medium">{msg.user}</div>
                  <div className="text-muted-foreground">{msg.text}</div>
                  <div className="text-xs text-muted-foreground">{msg.time}</div>
                </div>
              ))}
            </div>
            <div className="p-3 border-t">
              <input
                type="text"
                placeholder="Type a message..."
                className="w-full px-3 py-1 border rounded-md text-sm"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.currentTarget.value) {
                    setMessages(prev => [...prev, {
                      id: Date.now().toString(),
                      user: 'You',
                      text: e.currentTarget.value,
                      time: new Date().toLocaleTimeString()
                    }]);
                    e.currentTarget.value = '';
                  }
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="border-t px-4 py-1 flex items-center justify-between text-xs">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <Circle className="h-2 w-2 fill-green-500" />
            Connected to session
          </span>
          <span>Room: {roomId}</span>
        </div>
        <div className="flex items-center gap-4">
          {collaborators.map(collab => (
            <span key={collab.id} className="flex items-center gap-1">
              <Circle className="h-2 w-2" style={{ color: collab.color }} />
              {collab.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}