import { useState, useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from './ui/resizable';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { 
  CodeIcon, SettingsIcon, PaletteIcon, SaveIcon, 
  DownloadIcon, CopyIcon, TerminalIcon, UsersIcon, BrainIcon, SparklesIcon
} from 'lucide-react';

// Import configurations
import { configureMonacoIntelliSense, configureSyntaxValidation, advancedEditorOptions } from '@/lib/monaco-config';
import { registerCustomThemes, themeOptions } from '@/lib/monaco-themes';
import { EXTENDED_LANGUAGES, LANGUAGE_TEMPLATES } from '@/constants/languages-extended';
import { executeCode, validateCode } from '@/lib/code-execution';

// Import components
import CodeExecutor from './CodeExecutor';
import CollaborativeEditor, { Collaborator } from './CollaborativeEditor';

interface EnhancedCodeEditorProps {
  initialCode?: string;
  initialLanguage?: string;
  problemTitle?: string;
  problemDescription?: string;
  testCases?: unknown[];
  collaborationEnabled?: boolean;
  executionEnabled?: boolean;
  sessionId?: string;
}

export default function EnhancedCodeEditor({
  initialCode = '',
  initialLanguage = 'javascript',
  problemTitle = 'Code Editor',
  problemDescription,
  testCases = [],
  collaborationEnabled = false,
  executionEnabled = true,
  sessionId = 'demo-session',
}: EnhancedCodeEditorProps) {
  // Editor state
  const [code, setCode] = useState(initialCode || LANGUAGE_TEMPLATES[initialLanguage] || '');
  const [language, setLanguage] = useState(initialLanguage);
  const [theme, setTheme] = useState('ocean-dark');
  const [fontSize, setFontSize] = useState(14);
  const [minimap, setMinimap] = useState(true);
  const [wordWrap, setWordWrap] = useState(true);
  const [lineNumbers, setLineNumbers] = useState(true);
  const [fontLigatures, setFontLigatures] = useState(true);
  const [autoSave, setAutoSave] = useState(false);
  const [aiAssistEnabled, setAiAssistEnabled] = useState(true);
  
  // Editor refs
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const editorRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const monacoRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const completionDisposables = useRef<any[]>([]);
  
  // Collaboration state
  const [isConnected] = useState(true);
  const [collaborators] = useState<Collaborator[]>([
    {
      id: '1',
      name: 'Alice Johnson',
      email: 'alice@example.com',
      color: '#FF6B6B',
      role: 'editor',
      status: 'online',
      cursor: { line: 10, column: 15 },
      lastActivity: new Date(),
    },
    {
      id: '2',
      name: 'Bob Smith',
      email: 'bob@example.com',
      color: '#4ECDC4',
      role: 'viewer',
      status: 'idle',
      cursor: { line: 25, column: 8 },
      lastActivity: new Date(Date.now() - 5 * 60000),
    },
  ]);
  
  const currentUser: Collaborator = {
    id: 'current',
    name: 'You',
    email: 'you@example.com',
    color: '#45B7D1',
    role: 'owner',
    status: 'online',
    cursor: { line: 1, column: 1 },
  };

  // Handle editor mount
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleEditorDidMount = (editor: any, monaco: any) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // Register custom themes
    registerCustomThemes(monaco);

    // Configure IntelliSense
    setupIntelliSense(monaco, language);

    // Configure syntax validation
    configureSyntaxValidation(monaco, language);

    // Set initial theme
    monaco.editor.setTheme(theme);

    // Focus editor
    editor.focus();
  };

  // Setup IntelliSense
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const setupIntelliSense = (monaco: any, lang: string) => {
    // Dispose previous completions
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    completionDisposables.current.forEach((d: any) => d?.dispose());
    completionDisposables.current = [];

    // Setup new completions
    const disposable = configureMonacoIntelliSense(monaco, lang);
    if (disposable) {
      completionDisposables.current.push(disposable);
    }
  };

  // Handle language change
  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    setCode(LANGUAGE_TEMPLATES[newLanguage] || '');
    
    if (monacoRef.current) {
      setupIntelliSense(monacoRef.current, newLanguage);
      configureSyntaxValidation(monacoRef.current, newLanguage);
    }
  };

  // Handle code execution
  const handleExecute = async (execCode: string, execLanguage: string, input: string) => {
    const validation = validateCode(execCode, execLanguage);
    if (!validation.valid) {
      return {
        output: '',
        error: validation.error,
        executionTime: 0,
        memory: '0 MB',
        status: 'error' as const,
      };
    }

    const result = await executeCode({
      code: execCode,
      language: execLanguage,
      input,
      timeout: 5000,
      memoryLimit: 128,
    });

    return {
      output: result.output,
      error: result.error,
      executionTime: result.executionTime,
      memory: result.memoryUsed,
      status: result.status,
    };
  };

  // Auto-save functionality
  useEffect(() => {
    if (!autoSave) return;
    
    const timeout = setTimeout(() => {
      console.log('Auto-saving code...');
      // Implement save logic here
    }, 2000);

    return () => clearTimeout(timeout);
  }, [code, autoSave]);

  // Get editor options
  const getEditorOptions = () => ({
    ...advancedEditorOptions,
    fontSize,
    minimap: { enabled: minimap },
    wordWrap: wordWrap ? 'on' as const : 'off' as const,
    lineNumbers: lineNumbers ? 'on' as const : 'off' as const,
    fontLigatures,
    padding: { top: 16, bottom: 16 },
    scrollBeyondLastLine: false,
  });

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header Toolbar */}
      <Card className="rounded-none border-x-0 border-t-0">
        <CardContent className="p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold">{problemTitle}</h2>
              
              {/* Language Selector */}
              <Select value={language} onValueChange={handleLanguageChange}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue>
                    <div className="flex items-center gap-2">
                      <CodeIcon className="h-4 w-4" />
                      {EXTENDED_LANGUAGES.find(l => l.id === language)?.name}
                    </div>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  {EXTENDED_LANGUAGES.map(lang => (
                    <SelectItem key={lang.id} value={lang.id}>
                      <div className="flex items-center gap-2">
                        <span>{lang.icon}</span>
                        <span>{lang.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Theme Selector */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="icon">
                    <PaletteIcon className="h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-56">
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Editor Theme</h4>
                    <Select value={theme} onValueChange={setTheme}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {themeOptions.map(t => (
                          <SelectItem key={t.value} value={t.value}>
                            {t.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </PopoverContent>
              </Popover>

              {/* Editor Settings */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="icon">
                    <SettingsIcon className="h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <div className="space-y-4">
                    <h4 className="font-medium text-sm">Editor Settings</h4>
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="font-size" className="text-sm">Font Size</Label>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => setFontSize(Math.max(10, fontSize - 1))}
                          >
                            -
                          </Button>
                          <span className="w-8 text-center text-sm">{fontSize}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => setFontSize(Math.min(24, fontSize + 1))}
                          >
                            +
                          </Button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <Label htmlFor="minimap" className="text-sm">Minimap</Label>
                        <Switch
                          id="minimap"
                          checked={minimap}
                          onCheckedChange={setMinimap}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <Label htmlFor="word-wrap" className="text-sm">Word Wrap</Label>
                        <Switch
                          id="word-wrap"
                          checked={wordWrap}
                          onCheckedChange={setWordWrap}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <Label htmlFor="line-numbers" className="text-sm">Line Numbers</Label>
                        <Switch
                          id="line-numbers"
                          checked={lineNumbers}
                          onCheckedChange={setLineNumbers}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <Label htmlFor="font-ligatures" className="text-sm">Font Ligatures</Label>
                        <Switch
                          id="font-ligatures"
                          checked={fontLigatures}
                          onCheckedChange={setFontLigatures}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <Label htmlFor="auto-save" className="text-sm">Auto Save</Label>
                        <Switch
                          id="auto-save"
                          checked={autoSave}
                          onCheckedChange={setAutoSave}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <Label htmlFor="ai-assist" className="text-sm">
                          <div className="flex items-center gap-2">
                            <SparklesIcon className="h-3 w-3" />
                            AI Assist
                          </div>
                        </Label>
                        <Switch
                          id="ai-assist"
                          checked={aiAssistEnabled}
                          onCheckedChange={setAiAssistEnabled}
                        />
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="gap-2">
                <SaveIcon className="h-4 w-4" />
                Save
              </Button>
              <Button variant="outline" size="sm" className="gap-2">
                <DownloadIcon className="h-4 w-4" />
                Export
              </Button>
              <Button variant="outline" size="sm" className="gap-2">
                <CopyIcon className="h-4 w-4" />
                Copy
              </Button>
              {aiAssistEnabled && (
                <Button variant="outline" size="sm" className="gap-2">
                  <BrainIcon className="h-4 w-4" />
                  AI Hint
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          {/* Problem Description Panel (if provided) */}
          {problemDescription && (
            <>
              <ResizablePanel defaultSize={30} minSize={20} maxSize={50}>
                <ScrollArea className="h-full">
                  <div className="p-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Problem Description</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                          <p className="whitespace-pre-line">{problemDescription}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </ScrollArea>
              </ResizablePanel>
              <ResizableHandle withHandle />
            </>
          )}

          {/* Code Editor Panel */}
          <ResizablePanel defaultSize={problemDescription ? 40 : 60}>
            <div className="h-full relative">
              <Editor
                height="100%"
                language={language}
                theme={theme}
                value={code}
                onChange={(value) => setCode(value || '')}
                onMount={handleEditorDidMount}
                options={getEditorOptions()}
              />
            </div>
          </ResizablePanel>

          {/* Right Panel - Execution/Collaboration */}
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={30} minSize={20} maxSize={50}>
            <Tabs defaultValue={executionEnabled ? "execution" : "collaboration"} className="h-full flex flex-col">
              <TabsList className="mx-4 mt-4 grid w-fit grid-cols-2">
                {executionEnabled && (
                  <TabsTrigger value="execution" className="gap-2">
                    <TerminalIcon className="h-4 w-4" />
                    Execution
                  </TabsTrigger>
                )}
                {collaborationEnabled && (
                  <TabsTrigger value="collaboration" className="gap-2">
                    <UsersIcon className="h-4 w-4" />
                    Collaboration
                  </TabsTrigger>
                )}
              </TabsList>

              {executionEnabled && (
                <TabsContent value="execution" className="flex-1 p-4">
                  <CodeExecutor
                    code={code}
                    language={language}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    testCases={testCases as any}
                    onExecute={handleExecute}
                  />
                </TabsContent>
              )}

              {collaborationEnabled && (
                <TabsContent value="collaboration" className="flex-1 p-4">
                  <CollaborativeEditor
                    sessionId={sessionId}
                    currentUser={currentUser}
                    collaborators={collaborators}
                    isConnected={isConnected}
                    onInvite={() => console.log('Invite clicked')}
                    onShareLink={() => console.log('Share link clicked')}
                    onUserClick={(user) => console.log('User clicked:', user)}
                    onFollowUser={(userId) => console.log('Follow user:', userId)}
                  />
                </TabsContent>
              )}
            </Tabs>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}