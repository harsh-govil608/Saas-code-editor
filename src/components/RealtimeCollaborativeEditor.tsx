"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import Editor, { Monaco } from "@monaco-editor/react";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Play, Save, Users, Clock, Code2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { useUser } from "@clerk/nextjs";

interface RealtimeCollaborativeEditorProps {
  sessionId?: Id<"codeSessions">;
  interviewId?: Id<"interviews">;
  language?: string;
  initialCode?: string;
  onSessionCreated?: (sessionId: Id<"codeSessions">) => void;
}

interface Participant {
  userId: Id<"users">;
  cursorPosition?: { line: number; column: number };
  selection?: {
    start: { line: number; column: number };
    end: { line: number; column: number };
  };
  color: string;
  user?: {
    name: string;
    email: string;
    image?: string;
  } | null;
}

export default function RealtimeCollaborativeEditor({
  sessionId: initialSessionId,
  interviewId,
  language = "javascript",
  initialCode = "// Start coding here...",
  onSessionCreated,
}: RealtimeCollaborativeEditorProps) {
  const { user } = useUser();
  const [sessionId, setSessionId] = useState(initialSessionId);
  const [code, setCode] = useState(initialCode);
  const [monacoInstance, setMonacoInstance] = useState<Monaco | null>(null);
  const [editorInstance, setEditorInstance] = useState<any>(null);
  const [localVersion, setLocalVersion] = useState(1);
  const [isExecuting, setIsExecuting] = useState(false);
  const decorationsRef = useRef<string[]>([]);
  
  const createSession = useMutation(api.codeSessions.createSession);
  const updateCode = useMutation(api.codeSessions.updateCode);
  const joinSession = useMutation(api.codeSessions.joinSession);
  const leaveSession = useMutation(api.codeSessions.leaveSession);
  const executeCode = useMutation(api.codeSessions.executeCode);
  
  const session = useQuery(
    api.codeSessions.getSession,
    sessionId ? { sessionId } : "skip"
  );
  
  const sessionHistory = useQuery(
    api.codeSessions.getSessionHistory,
    sessionId ? { sessionId, limit: 10 } : "skip"
  );

  useEffect(() => {
    if (!sessionId && !initialSessionId) {
      createSession({
        interviewId,
        language,
        initialCode,
      }).then((newSessionId) => {
        setSessionId(newSessionId);
        onSessionCreated?.(newSessionId);
        toast.success("Collaborative session created!");
      });
    } else if (sessionId && !initialSessionId) {
      joinSession({ sessionId }).then(() => {
        toast.success("Joined collaborative session!");
      });
    }

    return () => {
      if (sessionId) {
        leaveSession({ sessionId });
      }
    };
  }, []);

  useEffect(() => {
    if (session && session.code !== code && session.version > localVersion) {
      setCode(session.code);
      setLocalVersion(session.version);
    }
  }, [session]);

  const handleEditorMount = (editor: any, monaco: Monaco) => {
    setEditorInstance(editor);
    setMonacoInstance(monaco);
    
    editor.onDidChangeCursorPosition((e: any) => {
      if (sessionId) {
        updateCode({
          sessionId,
          code,
          cursorPosition: {
            line: e.position.lineNumber - 1,
            column: e.position.column - 1,
          },
        });
      }
    });
    
    editor.onDidChangeCursorSelection((e: any) => {
      if (sessionId && !e.selection.isEmpty()) {
        updateCode({
          sessionId,
          code,
          selection: {
            start: {
              line: e.selection.startLineNumber - 1,
              column: e.selection.startColumn - 1,
            },
            end: {
              line: e.selection.endLineNumber - 1,
              column: e.selection.endColumn - 1,
            },
          },
        });
      }
    });
  };

  const handleCodeChange = useCallback((value: string | undefined) => {
    if (value !== undefined && value !== code && sessionId) {
      setCode(value);
      updateCode({
        sessionId,
        code: value,
      }).then(() => {
        setLocalVersion(prev => prev + 1);
      });
    }
  }, [sessionId, code, updateCode]);

  const renderParticipantCursors = useCallback(() => {
    if (!editorInstance || !monacoInstance || !session) return;

    const newDecorations: any[] = [];
    
    session.participants.forEach((participant) => {
      if (participant.user?.email === user?.primaryEmailAddress?.emailAddress) return;
      
      if (participant.cursorPosition) {
        newDecorations.push({
          range: new monacoInstance.Range(
            participant.cursorPosition.line + 1,
            participant.cursorPosition.column + 1,
            participant.cursorPosition.line + 1,
            participant.cursorPosition.column + 1
          ),
          options: {
            className: "other-user-cursor",
            hoverMessage: { value: participant.user?.name || "Unknown User" },
            afterContentClassName: `cursor-decoration`,
            afterContentStyle: {
              content: '"|"',
              color: participant.color,
              fontWeight: "bold",
            },
          },
        });
      }

      if (participant.selection) {
        newDecorations.push({
          range: new monacoInstance.Range(
            participant.selection.start.line + 1,
            participant.selection.start.column + 1,
            participant.selection.end.line + 1,
            participant.selection.end.column + 1
          ),
          options: {
            className: "other-user-selection",
            inlineClassName: "other-user-selection-inline",
            beforeContentClassName: "selection-decoration",
            beforeContentStyle: {
              backgroundColor: `${participant.color}30`,
            },
          },
        });
      }
    });

    decorationsRef.current = editorInstance.deltaDecorations(
      decorationsRef.current,
      newDecorations
    );
  }, [editorInstance, monacoInstance, session, user]);

  useEffect(() => {
    renderParticipantCursors();
  }, [renderParticipantCursors]);

  const handleExecute = async () => {
    if (!sessionId) return;
    
    setIsExecuting(true);
    try {
      const result = await executeCode({
        sessionId,
        code,
        language,
      });
      toast.success("Code execution started!");
    } catch (error) {
      toast.error("Failed to execute code");
    } finally {
      setIsExecuting(false);
    }
  };

  const handleSave = () => {
    if (sessionId) {
      toast.success("Session saved!");
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="border-b px-4 py-2 flex items-center justify-between bg-card">
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="gap-1">
            <Code2 className="h-3 w-3" />
            {language}
          </Badge>
          
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {session?.participants.length || 1} participants
            </span>
          </div>

          {session && (
            <div className="flex -space-x-2">
              {session.participants.slice(0, 5).map((participant, idx) => (
                <Avatar key={idx} className="h-6 w-6 border-2 border-background">
                  <AvatarImage src={participant.user?.image} />
                  <AvatarFallback style={{ backgroundColor: participant.color }}>
                    {participant.user?.name?.charAt(0) || "?"}
                  </AvatarFallback>
                </Avatar>
              ))}
              {session.participants.length > 5 && (
                <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-xs">
                  +{session.participants.length - 5}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={handleSave}
            disabled={!sessionId}
          >
            <Save className="mr-2 h-4 w-4" />
            Save
          </Button>
          <Button
            size="sm"
            onClick={handleExecute}
            disabled={!sessionId || isExecuting}
          >
            <Play className="mr-2 h-4 w-4" />
            {isExecuting ? "Running..." : "Run"}
          </Button>
        </div>
      </div>

      <div className="flex-1">
        <Editor
          height="100%"
          language={language}
          value={code}
          onChange={handleCodeChange}
          onMount={handleEditorMount}
          theme="vs-dark"
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            wordWrap: "on",
            automaticLayout: true,
            formatOnPaste: true,
            formatOnType: true,
            suggestOnTriggerCharacters: true,
            quickSuggestions: true,
            lineNumbers: "on",
            folding: true,
            bracketPairColorization: { enabled: true },
          }}
        />
      </div>

      {sessionHistory && sessionHistory.length > 0 && (
        <div className="border-t px-4 py-2 max-h-32 overflow-y-auto">
          <div className="text-xs text-muted-foreground mb-1">Recent Activity</div>
          <div className="space-y-1">
            {sessionHistory.slice(0, 3).map((snapshot, idx) => (
              <div key={idx} className="flex items-center gap-2 text-xs">
                <Clock className="h-3 w-3" />
                <span className="font-medium">{snapshot.author?.name}</span>
                <span className="text-muted-foreground">
                  updated {new Date(snapshot.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <style jsx global>{`
        .other-user-cursor::after {
          content: "|";
          position: absolute;
          animation: blink 1s infinite;
        }
        
        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
        
        .other-user-selection-inline {
          opacity: 0.3;
        }
      `}</style>
    </div>
  );
}