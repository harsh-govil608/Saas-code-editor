"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Terminal, 
  Plus, 
  X, 
  Maximize2, 
  Minimize2,
  Play,
  Square,
  RotateCcw,
  Copy,
  Settings,
  ChevronUp,
  ChevronDown,
  Command,
  Zap,
  FileText,
  Globe
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface TerminalSession {
  id: string;
  name: string;
  type: 'bash' | 'powershell' | 'cmd' | 'node' | 'python';
  output: Array<{
    type: 'command' | 'output' | 'error';
    content: string;
    timestamp: Date;
  }>;
  currentDirectory: string;
  isRunning: boolean;
}

interface IntegratedTerminalProps {
  initialDirectory?: string;
  onExecute?: (command: string) => void;
}

export default function IntegratedTerminal({ 
  initialDirectory = '~/projects/code-editor',
  onExecute 
}: IntegratedTerminalProps) {
  const [sessions, setSessions] = useState<TerminalSession[]>([
    {
      id: '1',
      name: 'Terminal 1',
      type: 'bash',
      output: [
        { type: 'output', content: 'Welcome to the Integrated Terminal', timestamp: new Date() },
        { type: 'output', content: 'Type "help" for available commands', timestamp: new Date() }
      ],
      currentDirectory: initialDirectory,
      isRunning: false
    }
  ]);

  const [activeSessionId, setActiveSessionId] = useState('1');
  const [currentCommand, setCurrentCommand] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isMaximized, setIsMaximized] = useState(false);
  const [fontSize, setFontSize] = useState(14);
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  const activeSession = sessions.find(s => s.id === activeSessionId);

  // Built-in commands
  const builtInCommands: Record<string, (args: string[]) => string> = {
    help: () => `Available commands:
  help          - Show this help message
  clear         - Clear terminal output
  ls            - List directory contents
  cd <dir>      - Change directory
  pwd           - Print working directory
  echo <text>   - Echo text to terminal
  npm <cmd>     - Run npm commands
  node <file>   - Execute JavaScript file
  python <file> - Execute Python file
  git <cmd>     - Git commands
  code <file>   - Open file in editor`,
    
    clear: () => {
      handleClear();
      return '';
    },
    
    pwd: () => activeSession?.currentDirectory || '',
    
    ls: () => `Documents/
Downloads/
Projects/
  code-editor/
    src/
    public/
    package.json
    README.md
Desktop/
Pictures/`,
    
    cd: (args) => {
      if (args.length === 0) return 'Usage: cd <directory>';
      const newDir = args[0];
      setSessions(prev => prev.map(s => 
        s.id === activeSessionId 
          ? { ...s, currentDirectory: newDir === '..' 
              ? s.currentDirectory.split('/').slice(0, -1).join('/') || '/'
              : newDir.startsWith('/') ? newDir : `${s.currentDirectory}/${newDir}` 
            }
          : s
      ));
      return `Changed directory to ${newDir}`;
    },
    
    echo: (args) => args.join(' '),
    
    npm: (args) => {
      const cmd = args[0];
      if (!cmd) return 'Usage: npm <command>';
      
      switch(cmd) {
        case 'start':
        case 'run':
          return `> project@1.0.0 ${args.slice(1).join(' ')}
> next dev

   ▲ Next.js 15.0.0
   - Local:        http://localhost:3000
   - Environments: .env.local

 ✓ Starting...
 ✓ Ready in 2.1s`;
        case 'install':
        case 'i':
          return `
added 234 packages, and audited 892 packages in 12s

156 packages are looking for funding
  run \`npm fund\` for details

found 0 vulnerabilities`;
        case 'test':
          return `> project@1.0.0 test
> jest

 PASS  src/components/__tests__/Editor.test.tsx
 PASS  src/components/__tests__/Terminal.test.tsx
 PASS  src/utils/__tests__/helpers.test.ts

Test Suites: 3 passed, 3 total
Tests:       15 passed, 15 total
Snapshots:   2 passed, 2 total
Time:        3.421s`;
        default:
          return `npm ${cmd}: command executed`;
      }
    },
    
    git: (args) => {
      const cmd = args[0];
      if (!cmd) return 'Usage: git <command>';
      
      switch(cmd) {
        case 'status':
          return `On branch main
Your branch is up to date with 'origin/main'.

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   src/components/Terminal.tsx
        modified:   README.md

no changes added to commit (use "git add" and/or "git commit -a")`;
        case 'log':
          return `commit abc123def456 (HEAD -> main, origin/main)
Author: John Doe <john@example.com>
Date:   Thu Nov 28 10:30:00 2024 +0000

    feat: Add integrated terminal component

commit def456ghi789
Author: Jane Smith <jane@example.com>
Date:   Wed Nov 27 15:45:00 2024 +0000

    fix: Resolve terminal rendering issues`;
        case 'branch':
          return `* main
  feature/terminal
  feature/ai-completion
  dev`;
        default:
          return `git ${cmd}: command executed`;
      }
    },
    
    node: (args) => {
      if (args.length === 0) return 'Usage: node <file>';
      return `Executing ${args[0]}...
Hello from Node.js!
Process completed with exit code 0`;
    },
    
    python: (args) => {
      if (args.length === 0) return 'Usage: python <file>';
      return `Python 3.11.0
Executing ${args[0]}...
Hello from Python!
Process completed successfully`;
    },
    
    code: (args) => {
      if (args.length === 0) return 'Usage: code <file>';
      toast.success(`Opening ${args[0]} in editor`);
      return `Opening ${args[0]} in editor...`;
    }
  };

  const handleCommand = useCallback((command: string) => {
    if (!command.trim()) return;

    // Add command to history
    setCommandHistory(prev => [...prev, command]);
    setHistoryIndex(-1);

    // Add command to output
    setSessions(prev => prev.map(s => 
      s.id === activeSessionId 
        ? {
            ...s,
            output: [...s.output, {
              type: 'command',
              content: `${s.currentDirectory} $ ${command}`,
              timestamp: new Date()
            }]
          }
        : s
    ));

    // Parse and execute command
    const [cmd, ...args] = command.trim().split(' ');
    
    if (cmd in builtInCommands) {
      const result = builtInCommands[cmd](args);
      if (result) {
        setSessions(prev => prev.map(s => 
          s.id === activeSessionId 
            ? {
                ...s,
                output: [...s.output, {
                  type: 'output',
                  content: result,
                  timestamp: new Date()
                }]
              }
            : s
        ));
      }
    } else {
      // Simulate command execution
      setSessions(prev => prev.map(s => 
        s.id === activeSessionId 
          ? {
              ...s,
              isRunning: true,
              output: [...s.output, {
                type: 'output',
                content: `Executing: ${command}...`,
                timestamp: new Date()
              }]
            }
          : s
      ));

      // Simulate async execution
      setTimeout(() => {
        setSessions(prev => prev.map(s => 
          s.id === activeSessionId 
            ? {
                ...s,
                isRunning: false,
                output: [...s.output, {
                  type: Math.random() > 0.8 ? 'error' : 'output',
                  content: Math.random() > 0.8 
                    ? `Error: Command '${cmd}' not found. Try 'help' for available commands.`
                    : `Command '${command}' executed successfully`,
                  timestamp: new Date()
                }]
              }
            : s
        ));
      }, 1000);
    }

    // Clear current command
    setCurrentCommand('');

    // Call external handler if provided
    if (onExecute) {
      onExecute(command);
    }
  }, [activeSessionId, onExecute]);

  const handleClear = () => {
    setSessions(prev => prev.map(s => 
      s.id === activeSessionId 
        ? { ...s, output: [] }
        : s
    ));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleCommand(currentCommand);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex < commandHistory.length - 1) {
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        setCurrentCommand(commandHistory[commandHistory.length - 1 - newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setCurrentCommand(commandHistory[commandHistory.length - 1 - newIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setCurrentCommand('');
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      handleClear();
    } else if (e.key === 'c' && e.ctrlKey && activeSession?.isRunning) {
      e.preventDefault();
      // Stop running command
      setSessions(prev => prev.map(s => 
        s.id === activeSessionId 
          ? {
              ...s,
              isRunning: false,
              output: [...s.output, {
                type: 'output',
                content: '^C',
                timestamp: new Date()
              }]
            }
          : s
      ));
    }
  };

  const createNewSession = (type: TerminalSession['type'] = 'bash') => {
    const newSession: TerminalSession = {
      id: Date.now().toString(),
      name: `Terminal ${sessions.length + 1}`,
      type,
      output: [
        { type: 'output', content: `New ${type} session started`, timestamp: new Date() }
      ],
      currentDirectory: initialDirectory,
      isRunning: false
    };
    setSessions(prev => [...prev, newSession]);
    setActiveSessionId(newSession.id);
    toast.success(`Created new ${type} terminal`);
  };

  const closeSession = (sessionId: string) => {
    if (sessions.length === 1) {
      toast.error('Cannot close the last terminal session');
      return;
    }
    setSessions(prev => prev.filter(s => s.id !== sessionId));
    if (activeSessionId === sessionId) {
      setActiveSessionId(sessions.find(s => s.id !== sessionId)?.id || '');
    }
    toast.success('Terminal session closed');
  };

  const copyOutput = () => {
    const output = activeSession?.output.map(o => o.content).join('\n') || '';
    navigator.clipboard.writeText(output);
    toast.success('Output copied to clipboard');
  };

  // Auto-scroll to bottom when new output is added
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [activeSession?.output]);

  // Focus input on mount and when switching sessions
  useEffect(() => {
    inputRef.current?.focus();
  }, [activeSessionId]);

  return (
    <div className={`flex flex-col bg-black text-green-400 ${isMaximized ? 'fixed inset-0 z-50' : 'h-full'}`}>
      {/* Terminal Header */}
      <div className="bg-gray-900 px-3 py-2 flex items-center justify-between border-b border-gray-800">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4" />
          <div className="flex gap-1">
            {sessions.map(session => (
              <div key={session.id} className="flex items-center">
                <Button
                  size="sm"
                  variant={session.id === activeSessionId ? 'secondary' : 'ghost'}
                  className="h-7 px-2 text-xs"
                  onClick={() => setActiveSessionId(session.id)}
                >
                  {session.type === 'bash' && <Terminal className="mr-1 h-3 w-3" />}
                  {session.type === 'node' && <Zap className="mr-1 h-3 w-3" />}
                  {session.type === 'python' && <FileText className="mr-1 h-3 w-3" />}
                  {session.name}
                  {session.isRunning && (
                    <div className="ml-1 h-2 w-2 bg-green-500 rounded-full animate-pulse" />
                  )}
                </Button>
                {sessions.length > 1 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 w-7 p-0 ml-1"
                    onClick={() => closeSession(session.id)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </div>
            ))}
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0"
              onClick={() => createNewSession()}
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {/* Terminal Type Selector */}
          <select
            className="bg-gray-800 text-green-400 text-xs px-2 py-1 rounded border border-gray-700"
            onChange={(e) => createNewSession(e.target.value as TerminalSession['type'])}
            value=""
          >
            <option value="" disabled>New Terminal</option>
            <option value="bash">Bash</option>
            <option value="powershell">PowerShell</option>
            <option value="cmd">CMD</option>
            <option value="node">Node.js</option>
            <option value="python">Python</option>
          </select>

          {activeSession?.isRunning && (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0 text-red-400"
              onClick={() => {
                setSessions(prev => prev.map(s => 
                  s.id === activeSessionId 
                    ? { ...s, isRunning: false }
                    : s
                ));
              }}
            >
              <Square className="h-3 w-3" />
            </Button>
          )}

          <Button
            size="sm"
            variant="ghost"
            className="h-7 w-7 p-0"
            onClick={handleClear}
          >
            <RotateCcw className="h-3 w-3" />
          </Button>

          <Button
            size="sm"
            variant="ghost"
            className="h-7 w-7 p-0"
            onClick={copyOutput}
          >
            <Copy className="h-3 w-3" />
          </Button>

          <Button
            size="sm"
            variant="ghost"
            className="h-7 w-7 p-0"
            onClick={() => setFontSize(prev => Math.max(10, prev - 2))}
          >
            <ChevronDown className="h-3 w-3" />
          </Button>

          <Button
            size="sm"
            variant="ghost"
            className="h-7 w-7 p-0"
            onClick={() => setFontSize(prev => Math.min(24, prev + 2))}
          >
            <ChevronUp className="h-3 w-3" />
          </Button>

          <Button
            size="sm"
            variant="ghost"
            className="h-7 w-7 p-0"
            onClick={() => setIsMaximized(!isMaximized)}
          >
            {isMaximized ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
          </Button>
        </div>
      </div>

      {/* Terminal Output */}
      <div
        ref={outputRef}
        className="flex-1 overflow-auto p-4 font-mono"
        style={{ fontSize: `${fontSize}px` }}
        onClick={() => inputRef.current?.focus()}
      >
        {activeSession?.output.map((line, index) => (
          <div
            key={index}
            className={`whitespace-pre-wrap ${
              line.type === 'error' ? 'text-red-400' : 
              line.type === 'command' ? 'text-cyan-400' : 
              'text-green-400'
            }`}
          >
            {line.content}
          </div>
        ))}
        
        {/* Current Input Line */}
        <div className="flex items-center">
          <span className="text-cyan-400 mr-2">
            {activeSession?.currentDirectory} $
          </span>
          <input
            ref={inputRef}
            type="text"
            value={currentCommand}
            onChange={(e) => setCurrentCommand(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent outline-none text-green-400"
            disabled={activeSession?.isRunning}
            placeholder={activeSession?.isRunning ? "Running..." : "Type a command..."}
            style={{ fontSize: `${fontSize}px` }}
          />
          {activeSession?.isRunning && (
            <div className="ml-2 h-4 w-4 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
          )}
        </div>
      </div>

      {/* Terminal Status Bar */}
      <div className="bg-gray-900 px-3 py-1 flex items-center justify-between text-xs border-t border-gray-800">
        <div className="flex items-center gap-4">
          <span className="text-gray-500">
            {activeSession?.type.toUpperCase()}
          </span>
          <span className="text-gray-500">
            UTF-8
          </span>
          <span className="text-gray-500">
            {commandHistory.length} commands
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-500">
            Font: {fontSize}px
          </span>
          {activeSession?.isRunning ? (
            <span className="text-yellow-400 flex items-center gap-1">
              <div className="h-2 w-2 bg-yellow-400 rounded-full animate-pulse" />
              Running
            </span>
          ) : (
            <span className="text-green-400 flex items-center gap-1">
              <div className="h-2 w-2 bg-green-400 rounded-full" />
              Ready
            </span>
          )}
        </div>
      </div>
    </div>
  );
}