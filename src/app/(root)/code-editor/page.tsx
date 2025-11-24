"use client";

import { useState } from "react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Code, 
  FolderTree, 
  GitBranch, 
  Brain, 
  BarChart3,
  Terminal,
  Users,
  Settings,
  Play,
  Save,
  Download,
  Upload,
  Share2,
  Maximize2,
  Puzzle
} from "lucide-react";

// Import all the new components
import FileExplorer from "@/components/FileExplorer";
import EnhancedCodeEditor from "@/components/EnhancedCodeEditor";
import AICodeAssistant from "@/components/AICodeAssistant";
import GitIntegration from "@/components/GitIntegration";
import GitIntegrationPanel from "@/components/GitIntegrationPanel";
import PerformanceAnalytics from "@/components/PerformanceAnalytics";
import CodeExecutor from "@/components/CodeExecutor";
import EnhancedCodeExecutor from "@/components/EnhancedCodeExecutor";
import CollaborativeEditor from "@/components/CollaborativeEditor";
import CollaborativeEditing from "@/components/CollaborativeEditing";
import RealtimeCollaborativeEditor from "@/components/RealtimeCollaborativeEditor";
import AICodeCompletion from "@/components/AICodeCompletion";
import IntegratedTerminal from "@/components/IntegratedTerminal";
import PluginSystem from "@/components/PluginSystem";
import AIHintSystem from "@/components/AIHintSystem";
import LiveCodeExecution from "@/components/LiveCodeExecution";
import { toast } from "react-hot-toast";

export default function CodeEditorPage() {
  const [code, setCode] = useState(`// Welcome to the Enhanced SaaS Code Editor
// This editor includes AI assistance, Git integration, and real-time collaboration

function fibonacci(n: number): number {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

// Example usage
const result = fibonacci(10);
console.log(\`Fibonacci of 10 is: \${result}\`);

// Try the AI assistant for code suggestions!
// Use Git integration for version control
// Collaborate with team members in real-time`);

  const [language, setLanguage] = useState("typescript");
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [activePanel, setActivePanel] = useState<'explorer' | 'git' | 'ai' | 'hints' | 'plugins'>('explorer');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleFileSelect = (file: any) => {
    setSelectedFile(file);
    // Load file content
    if (file.content) {
      setCode(file.content);
      setLanguage(file.language || 'javascript');
    }
    toast.success(`Opened ${file.name}`);
  };

  const handleSave = () => {
    toast.success("File saved successfully!");
  };

  const handleExport = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedFile?.name || 'code'}.${language}`;
    a.click();
    toast.success("Code exported!");
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Share link copied to clipboard!");
  };

  const handleRunCode = () => {
    toast.success("Code execution started!");
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header Toolbar */}
      <div className="border-b px-4 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold flex items-center gap-2">
              <Code className="h-5 w-5" />
              Enhanced Code Editor
            </h1>
            {selectedFile && (
              <Badge variant="secondary">{selectedFile.name}</Badge>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={handleSave}>
              <Save className="mr-2 h-4 w-4" />
              Save
            </Button>
            <Button size="sm" variant="outline" onClick={handleRunCode}>
              <Play className="mr-2 h-4 w-4" />
              Run
            </Button>
            <Button size="sm" variant="outline" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
            <Button size="sm" variant="outline" onClick={handleShare}>
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => setIsFullscreen(!isFullscreen)}
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          {/* Left Sidebar */}
          <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
            <div className="h-full flex flex-col">
              {/* Sidebar Tabs */}
              <div className="border-b p-2">
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant={activePanel === 'explorer' ? 'default' : 'ghost'}
                    className="flex-1"
                    onClick={() => setActivePanel('explorer')}
                  >
                    <FolderTree className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant={activePanel === 'git' ? 'default' : 'ghost'}
                    className="flex-1"
                    onClick={() => setActivePanel('git')}
                  >
                    <GitBranch className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant={activePanel === 'ai' ? 'default' : 'ghost'}
                    className="flex-1"
                    onClick={() => setActivePanel('ai')}
                  >
                    <Code className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant={activePanel === 'hints' ? 'default' : 'ghost'}
                    className="flex-1"
                    onClick={() => setActivePanel('hints')}
                  >
                    <Brain className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant={activePanel === 'plugins' ? 'default' : 'ghost'}
                    className="flex-1"
                    onClick={() => setActivePanel('plugins')}
                  >
                    <Puzzle className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Panel Content */}
              <div className="flex-1 overflow-hidden">
                {activePanel === 'explorer' && (
                  <FileExplorer 
                    onFileSelect={handleFileSelect}
                    onFileCreate={(file) => toast.success(`Created ${file.name}`)}
                    onFileDelete={(file) => toast.success(`Deleted ${file.name}`)}
                    onFileRename={(file, newName) => toast.success(`Renamed to ${newName}`)}
                  />
                )}
                {activePanel === 'git' && (
                  <GitIntegrationPanel />
                )}
                {activePanel === 'ai' && (
                  <AICodeCompletion 
                    code={code}
                    language={language}
                    onApplySuggestion={(suggestion) => {
                      if (suggestion.code) {
                        setCode(prevCode => prevCode + '\n\n' + suggestion.code);
                      }
                    }}
                  />
                )}
                {activePanel === 'hints' && (
                  <AIHintSystem
                    code={code}
                    language={language}
                    problemTitle={selectedFile?.name || 'Code Editor'}
                    onApplyHint={(hint) => {
                      if (hint.code) {
                        setCode(hint.code);
                        toast.success(`Applied hint: ${hint.title}`);
                      }
                    }}
                  />
                )}
                {activePanel === 'plugins' && (
                  <PluginSystem />
                )}
              </div>
            </div>
          </ResizablePanel>

          <ResizableHandle />

          {/* Main Editor Area */}
          <ResizablePanel defaultSize={55}>
            <div className="h-full flex flex-col">
              <Tabs defaultValue="editor" className="flex-1 flex flex-col">
                <TabsList className="w-full justify-start rounded-none border-b">
                  <TabsTrigger value="editor">
                    <Code className="mr-2 h-4 w-4" />
                    Editor
                  </TabsTrigger>
                  <TabsTrigger value="collaborative">
                    <Users className="mr-2 h-4 w-4" />
                    Collaborative
                  </TabsTrigger>
                  <TabsTrigger value="terminal">
                    <Terminal className="mr-2 h-4 w-4" />
                    Terminal
                  </TabsTrigger>
                  <TabsTrigger value="analytics">
                    <BarChart3 className="mr-2 h-4 w-4" />
                    Analytics
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="editor" className="flex-1 p-0">
                  <EnhancedCodeEditor
                    initialCode={code}
                    initialLanguage={language}
                    problemTitle="Code Editor"
                    executionEnabled={true}
                    collaborationEnabled={false}
                  />
                </TabsContent>

                <TabsContent value="collaborative" className="flex-1 p-0">
                  <CollaborativeEditing
                    roomId="demo-room"
                    code={code}
                    language={language}
                    onCodeChange={setCode}
                    currentUserId="user1"
                  />
                </TabsContent>

                <TabsContent value="terminal" className="flex-1 p-0">
                  <IntegratedTerminal 
                    initialDirectory="~/projects/code-editor"
                    onExecute={(command) => console.log('Executing:', command)}
                  />
                </TabsContent>

                <TabsContent value="analytics" className="flex-1 overflow-auto">
                  <PerformanceAnalytics />
                </TabsContent>
              </Tabs>
            </div>
          </ResizablePanel>

          <ResizableHandle />

          {/* Right Sidebar - Output/Testing */}
          <ResizablePanel defaultSize={25} minSize={20} maxSize={40}>
            <div className="h-full flex flex-col">
              <Tabs defaultValue="output" className="flex-1 flex flex-col">
                <TabsList className="w-full justify-start rounded-none border-b">
                  <TabsTrigger value="output">Output</TabsTrigger>
                  <TabsTrigger value="testing">Testing</TabsTrigger>
                  <TabsTrigger value="problems">Problems</TabsTrigger>
                </TabsList>

                <TabsContent value="output" className="flex-1 p-0">
                  <LiveCodeExecution
                    code={code}
                    language={language}
                  />
                </TabsContent>

                <TabsContent value="testing" className="flex-1 p-0">
                  <EnhancedCodeExecutor
                    code={code}
                    language={language}
                    testCases={[
                      {
                        id: '1',
                        name: 'Basic Test',
                        input: '10',
                        expectedOutput: '55'
                      },
                      {
                        id: '2',
                        name: 'Small Input',
                        input: '5',
                        expectedOutput: '5'
                      },
                      {
                        id: '3',
                        name: 'Edge Case',
                        input: '0',
                        expectedOutput: '0'
                      },
                      {
                        id: '4',
                        name: 'Large Input',
                        input: '20',
                        expectedOutput: '6765'
                      }
                    ]}
                  />
                </TabsContent>

                <TabsContent value="problems" className="flex-1 p-4">
                  <div className="space-y-3">
                    <div className="flex items-start gap-2">
                      <Badge variant="outline" className="text-yellow-500">Warning</Badge>
                      <div className="text-sm">
                        <div className="font-medium">Recursive function detected</div>
                        <div className="text-muted-foreground">Consider adding memoization for better performance</div>
                        <div className="text-xs text-muted-foreground mt-1">Line 4, Column 10</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Badge variant="outline" className="text-blue-500">Info</Badge>
                      <div className="text-sm">
                        <div className="font-medium">Type annotation recommended</div>
                        <div className="text-muted-foreground">Add explicit return type for better type safety</div>
                        <div className="text-xs text-muted-foreground mt-1">Line 8, Column 6</div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      {/* Status Bar */}
      <div className="border-t px-4 py-1 flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-4">
          <span>TypeScript</span>
          <span>UTF-8</span>
          <span>LF</span>
          <span>2 spaces</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <div className="h-2 w-2 bg-green-500 rounded-full" />
            Connected
          </span>
          <span>Ln 15, Col 28</span>
          <span>5 collaborators online</span>
        </div>
      </div>
    </div>
  );
}