"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useAction } from "convex/react";
import { api } from "@convex/_generated/api";
import Editor, { Monaco } from "@monaco-editor/react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Code, Play, Download, Users, Terminal, GitBranch, FolderTree, Puzzle, BarChart3,
  Sparkles, Lightbulb, Loader2, AlertTriangle, Info,
} from "lucide-react";
import { toast } from "react-hot-toast";

import { runClientSide } from "@/lib/client-runner";
import RealtimeCollaborativeEditor from "@/components/RealtimeCollaborativeEditor";
import IntegratedTerminal from "@/components/IntegratedTerminal";
import PerformanceAnalytics from "@/components/PerformanceAnalytics";
import GitIntegrationPanel from "@/components/GitIntegrationPanel";
import FileExplorer from "@/components/FileExplorer";
import PluginSystem from "@/components/PluginSystem";

// Languages the Piston runtime (convex runCode) actually supports.
const LANGUAGES = [
  { id: "javascript", label: "JavaScript" },
  { id: "typescript", label: "TypeScript" },
  { id: "python", label: "Python" },
  { id: "java", label: "Java" },
  { id: "cpp", label: "C++" },
  { id: "c", label: "C" },
  { id: "go", label: "Go" },
  { id: "rust", label: "Rust" },
  { id: "ruby", label: "Ruby" },
  { id: "php", label: "PHP" },
];

// Small reusable "not-real-yet" badge for the showcase tabs.
function DemoBadge() {
  return (
    <Badge variant="outline" className="ml-2 text-[10px] uppercase tracking-wide text-amber-500 border-amber-500/50">
      Demo
    </Badge>
  );
}

function DemoNotice({ feature }: { feature: string }) {
  return (
    <div className="m-4 rounded-md border border-amber-500/40 bg-amber-500/5 p-3 text-xs text-amber-600 dark:text-amber-300 flex items-start gap-2">
      <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
      <span>
        <b>Demo feature.</b> {feature} is a UI showcase and isn&apos;t connected to a real backend yet.
      </span>
    </div>
  );
}

export default function CodeEditorPage() {
  const [code, setCode] = useState(`// Real editor — edit, then press Run to execute on the server.
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}
console.log("fib(10) =", fibonacci(10));`);
  const [language, setLanguage] = useState("javascript");
  const [cursor, setCursor] = useState({ line: 1, col: 1 });
  const [markers, setMarkers] = useState<{ message: string; severity: number; line: number; col: number }[]>([]);
  const [output, setOutput] = useState<{ text: string; error?: string; ms: number } | null>(null);
  const [running, setRunning] = useState(false);

  // AI state
  const [aiSuggestion, setAiSuggestion] = useState<string>("");
  const [aiLoading, setAiLoading] = useState(false);
  const [hints, setHints] = useState<string[]>([]);
  const [hintsLoading, setHintsLoading] = useState(false);
  const [aiError, setAiError] = useState<string>("");

  const editorRef = useRef<any>(null);
  const monacoRef = useRef<Monaco | null>(null);

  const runCode = useAction(api.codeSessions.runCode);
  const getCompletion = useAction(api.ai.getCompletion);
  const getHints = useAction(api.ai.getHints);

  const handleMount = (editor: any, monaco: Monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    editor.onDidChangeCursorPosition((e: any) =>
      setCursor({ line: e.position.lineNumber, col: e.position.column })
    );
  };

  // Live Problems: read Monaco's real diagnostic markers.
  useEffect(() => {
    const monaco = monacoRef.current;
    if (!monaco) return;
    const update = () => {
      const editor = editorRef.current;
      const model = editor?.getModel();
      if (!model) return;
      const ms = monaco.editor.getModelMarkers({ resource: model.uri });
      setMarkers(ms.map((m: any) => ({ message: m.message, severity: m.severity, line: m.startLineNumber, col: m.startColumn })));
    };
    const sub = monaco.editor.onDidChangeMarkers(update);
    update();
    return () => sub.dispose();
  }, [code, language]);

  const handleRun = async () => {
    setRunning(true);
    setOutput(null);
    try {
      // JS/TS run for real, right here in a sandboxed Web Worker (no external service).
      // Other languages need a server runtime — the public Piston API went whitelist-only
      // on 2026-02-15, so runCode returns that message until a Piston instance is configured.
      const res =
        language === "javascript" || language === "typescript"
          ? await runClientSide(code, language)
          : await runCode({ code, language });
      setOutput({ text: res.output || "", error: res.error, ms: res.executionTime });
      if (res.status === "completed") toast.success(`Ran in ${res.executionTime}ms`);
      else toast.error("Execution failed");
    } catch (e) {
      setOutput({ text: "", error: e instanceof Error ? e.message : "Execution failed", ms: 0 });
    } finally {
      setRunning(false);
    }
  };

  const handleExport = () => {
    const blob = new Blob([code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `code.${language}`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported");
  };

  const handleSuggest = useCallback(async () => {
    setAiLoading(true);
    setAiError("");
    try {
      const res = await getCompletion({ code, language });
      if (res.available) setAiSuggestion(res.suggestion);
      else setAiError(res.error || "AI unavailable");
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "AI error");
    } finally {
      setAiLoading(false);
    }
  }, [code, language, getCompletion]);

  const handleHints = useCallback(async () => {
    setHintsLoading(true);
    setAiError("");
    try {
      const res = await getHints({ code, language, problemTitle: "Code editor" });
      if (res.available) setHints(res.hints);
      else setAiError(res.error || "AI unavailable");
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "AI error");
    } finally {
      setHintsLoading(false);
    }
  }, [code, language, getHints]);

  const errorCount = markers.filter((m) => m.severity >= 8).length;
  const warnCount = markers.filter((m) => m.severity >= 4 && m.severity < 8).length;

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Toolbar */}
      <div className="border-b px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold flex items-center gap-2">
            <Code className="h-5 w-5" /> Code Editor
          </h1>
          <Select value={language} onValueChange={(v) => setLanguage(v)}>
            <SelectTrigger className="w-40 h-8"><SelectValue /></SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((l) => <SelectItem key={l.id} value={l.id}>{l.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={handleRun} disabled={running}>
            {running ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
            Run
          </Button>
          <Button size="sm" variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" /> Export
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          {/* Left: AI + demo panels */}
          <ResizablePanel defaultSize={22} minSize={16} maxSize={32}>
            <Tabs defaultValue="ai" className="h-full flex flex-col">
              <TabsList className="w-full justify-start rounded-none border-b flex-wrap h-auto">
                <TabsTrigger value="ai"><Sparkles className="h-4 w-4" /></TabsTrigger>
                <TabsTrigger value="files"><FolderTree className="h-4 w-4" /></TabsTrigger>
                <TabsTrigger value="git"><GitBranch className="h-4 w-4" /></TabsTrigger>
                <TabsTrigger value="plugins"><Puzzle className="h-4 w-4" /></TabsTrigger>
              </TabsList>

              <TabsContent value="ai" className="flex-1 overflow-auto p-3 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Sparkles className="h-4 w-4 text-emerald-500" /> AI Assistant <Badge variant="secondary" className="text-[10px]">Claude</Badge>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1" onClick={handleSuggest} disabled={aiLoading}>
                    {aiLoading ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Sparkles className="mr-1 h-3 w-3" />}
                    Suggest
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1" onClick={handleHints} disabled={hintsLoading}>
                    {hintsLoading ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Lightbulb className="mr-1 h-3 w-3" />}
                    Hints
                  </Button>
                </div>
                {aiError && <p className="text-xs text-amber-500">{aiError}</p>}
                {aiSuggestion && (
                  <div className="rounded border bg-muted/40 p-2">
                    <div className="text-xs font-medium mb-1 flex items-center justify-between">
                      Suggestion
                      <Button size="sm" variant="ghost" className="h-6 text-xs" onClick={() => { setCode((c) => c + "\n" + aiSuggestion); toast.success("Inserted"); }}>Insert</Button>
                    </div>
                    <pre className="text-[11px] whitespace-pre-wrap font-mono">{aiSuggestion}</pre>
                  </div>
                )}
                {hints.length > 0 && (
                  <ol className="space-y-2 list-decimal list-inside">
                    {hints.map((h, i) => <li key={i} className="text-xs text-muted-foreground">{h}</li>)}
                  </ol>
                )}
                <p className="text-[10px] text-muted-foreground pt-2 border-t">Set <code>OPENAI_API_KEY</code> in Convex to enable AI.</p>
              </TabsContent>

              <TabsContent value="files" className="flex-1 overflow-hidden">
                <DemoNotice feature="The file explorer" />
                <FileExplorer onFileSelect={() => {}} onFileCreate={() => {}} onFileDelete={() => {}} onFileRename={() => {}} />
              </TabsContent>
              <TabsContent value="git" className="flex-1 overflow-hidden">
                <DemoNotice feature="Git integration" />
                <GitIntegrationPanel />
              </TabsContent>
              <TabsContent value="plugins" className="flex-1 overflow-hidden">
                <DemoNotice feature="The plugin marketplace" />
                <PluginSystem />
              </TabsContent>
            </Tabs>
          </ResizablePanel>

          <ResizableHandle />

          {/* Center: editor / collaborative / demo tabs */}
          <ResizablePanel defaultSize={53}>
            <Tabs defaultValue="editor" className="h-full flex flex-col">
              <TabsList className="w-full justify-start rounded-none border-b">
                <TabsTrigger value="editor"><Code className="mr-2 h-4 w-4" />Editor</TabsTrigger>
                <TabsTrigger value="collab"><Users className="mr-2 h-4 w-4" />Collaborative</TabsTrigger>
                <TabsTrigger value="terminal"><Terminal className="mr-2 h-4 w-4" />Terminal<DemoBadge /></TabsTrigger>
                <TabsTrigger value="analytics"><BarChart3 className="mr-2 h-4 w-4" />Analytics<DemoBadge /></TabsTrigger>
              </TabsList>

              <TabsContent value="editor" className="flex-1 p-0">
                <Editor
                  height="100%"
                  theme="vs-dark"
                  language={language}
                  value={code}
                  onChange={(v) => setCode(v ?? "")}
                  onMount={handleMount}
                  options={{ fontSize: 14, minimap: { enabled: false }, wordWrap: "on", automaticLayout: true, scrollBeyondLastLine: false }}
                />
              </TabsContent>

              <TabsContent value="collab" className="flex-1 p-0">
                {/* The real Convex-backed collaborative editor (live cursors + shared buffer). */}
                <RealtimeCollaborativeEditor language={language} initialCode={code} />
              </TabsContent>

              <TabsContent value="terminal" className="flex-1 p-0">
                <DemoNotice feature="The integrated terminal" />
                <IntegratedTerminal initialDirectory="~/project" onExecute={() => {}} />
              </TabsContent>
              <TabsContent value="analytics" className="flex-1 overflow-auto">
                <DemoNotice feature="Performance analytics" />
                <PerformanceAnalytics />
              </TabsContent>
            </Tabs>
          </ResizablePanel>

          <ResizableHandle />

          {/* Right: output / problems */}
          <ResizablePanel defaultSize={25} minSize={18} maxSize={40}>
            <Tabs defaultValue="output" className="h-full flex flex-col">
              <TabsList className="w-full justify-start rounded-none border-b">
                <TabsTrigger value="output">Output</TabsTrigger>
                <TabsTrigger value="problems">
                  Problems{markers.length > 0 && <Badge variant="secondary" className="ml-2 text-[10px]">{markers.length}</Badge>}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="output" className="flex-1 p-0">
                <div className="h-full bg-black text-green-400 font-mono text-xs p-3 overflow-auto">
                  {running && <div className="text-muted-foreground">Running on server…</div>}
                  {!running && !output && <div className="text-gray-500">Press Run to execute your code on the Piston sandbox.</div>}
                  {output?.text && <pre className="whitespace-pre-wrap">{output.text}</pre>}
                  {output?.error && <pre className="whitespace-pre-wrap text-red-400">{output.error}</pre>}
                  {output && <div className="text-gray-600 mt-2">— exited in {output.ms}ms —</div>}
                </div>
              </TabsContent>

              <TabsContent value="problems" className="flex-1 p-3 overflow-auto">
                {markers.length === 0 ? (
                  <div className="text-sm text-muted-foreground">No problems detected.</div>
                ) : (
                  <div className="space-y-2">
                    {markers.map((m, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm">
                        {m.severity >= 8
                          ? <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                          : <Info className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />}
                        <div>
                          <div>{m.message}</div>
                          <div className="text-xs text-muted-foreground">Ln {m.line}, Col {m.col}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      {/* Status bar — real language, cursor, and problem counts */}
      <div className="border-t px-4 py-1 flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-4">
          <span>{LANGUAGES.find((l) => l.id === language)?.label ?? language}</span>
          <span>UTF-8</span>
          {errorCount > 0 && <span className="text-red-500">{errorCount} error{errorCount > 1 ? "s" : ""}</span>}
          {warnCount > 0 && <span className="text-amber-500">{warnCount} warning{warnCount > 1 ? "s" : ""}</span>}
        </div>
        <div className="flex items-center gap-4">
          <span>Ln {cursor.line}, Col {cursor.col}</span>
        </div>
      </div>
    </div>
  );
}
