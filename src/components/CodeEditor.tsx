import { CODING_QUESTIONS, LANGUAGES } from "@/constants";
import { useState, useRef, useEffect } from "react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "./ui/resizable";
import { ScrollArea, ScrollBar } from "./ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { AlertCircleIcon, BookIcon, LightbulbIcon, CodeIcon, SettingsIcon, PaletteIcon, SparklesIcon, TrophyIcon, FlameIcon, ZapIcon } from "lucide-react";
import Editor, { Monaco } from "@monaco-editor/react";
import { configureMonacoIntelliSense, configureSyntaxValidation, advancedEditorOptions } from "@/lib/monaco-config";
import { registerCustomThemes, themeOptions } from "@/lib/monaco-themes";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import type { editor, IDisposable } from "monaco-editor";
import CodeRain from "./CodeRain";
import EasterEgg from "./EasterEgg";
import AnimatedCounter from "./AnimatedCounter";

function CodeEditor() {
    const [selectedQuestion, setSelectedQuestion] = useState(CODING_QUESTIONS[0]);
    const [language, setLanguage] = useState<"javascript" | "python" | "java">(LANGUAGES[0].id);
    const [code, setCode] = useState(selectedQuestion.starterCode[language]);
    const [theme, setTheme] = useState("vs-dark");
    const [fontSize, setFontSize] = useState(14);
    const [minimap, setMinimap] = useState(true);
    const [wordWrap, setWordWrap] = useState(true);
    const [lineNumbers, setLineNumbers] = useState(true);
    const [fontLigatures, setFontLigatures] = useState(true);
    const [matrixMode, setMatrixMode] = useState(false);
    const [streak, setStreak] = useState(0);
    const [charactersTyped, setCharactersTyped] = useState(0);
    const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
    const monacoRef = useRef<Monaco | null>(null);
    const completionDisposables = useRef<IDisposable[]>([]);
    const lastCodeLength = useRef(0);

    const handleQuestionChange = (questionId: string) => {
        const question = CODING_QUESTIONS.find((q) => q.id === questionId)!;
        setSelectedQuestion(question);
        setCode(question.starterCode[language]);
    };

    const handleLanguageChange = (newLanguage: "javascript" | "python" | "java") => {
        setLanguage(newLanguage);
        setCode(selectedQuestion.starterCode[newLanguage]);
    };

    const handleEditorDidMount = (editor: editor.IStandaloneCodeEditor, monaco: Monaco) => {
        editorRef.current = editor;
        monacoRef.current = monaco;

        // Register custom themes
        registerCustomThemes(monaco);

        // Configure IntelliSense for the current language
        setupIntelliSense(monaco, language);

        // Configure syntax validation
        configureSyntaxValidation(monaco, language);

        // Track typing for stats
        editor.onDidChangeModelContent(() => {
            const currentLength = editor.getValue().length;
            if (currentLength > lastCodeLength.current) {
                setCharactersTyped(prev => prev + (currentLength - lastCodeLength.current));
                setStreak(prev => prev + 1);
            }
            lastCodeLength.current = currentLength;
        });

        // Focus editor
        editor.focus();
    };

    const setupIntelliSense = (monaco: Monaco, lang: string) => {
        // Dispose previous completions
        completionDisposables.current.forEach(d => d?.dispose());
        completionDisposables.current = [];

        // Setup new completions
        const disposable = configureMonacoIntelliSense(monaco, lang);
        if (disposable) {
            completionDisposables.current.push(disposable);
        }
    };

    useEffect(() => {
        if (monacoRef.current) {
            setupIntelliSense(monacoRef.current, language);
            configureSyntaxValidation(monacoRef.current, language);
        }
    }, [language]);

    useEffect(() => {
        return () => {
            // Cleanup completions on unmount
            completionDisposables.current.forEach(d => d?.dispose());
        };
    }, []);

    const getEditorOptions = (): editor.IStandaloneEditorConstructionOptions => ({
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
        <>
            {matrixMode && <CodeRain />}
            <EasterEgg />
            
            <ResizablePanelGroup direction="vertical" className="min-h-[calc-100vh-4rem-1px] relative">
                {/* Coding Stats Bar */}
                <div className="absolute top-2 right-2 z-20 flex items-center gap-4 bg-card/80 backdrop-blur-sm rounded-lg px-4 py-2 border animate-slide-in">
                    <div className="flex items-center gap-2">
                        <FlameIcon className="h-4 w-4 text-orange-500" />
                        <span className="text-sm font-medium">Streak:</span>
                        <AnimatedCounter target={streak} className="text-sm font-bold text-orange-500" />
                    </div>
                    <div className="flex items-center gap-2">
                        <ZapIcon className="h-4 w-4 text-yellow-500" />
                        <span className="text-sm font-medium">Characters:</span>
                        <AnimatedCounter target={charactersTyped} className="text-sm font-bold text-yellow-500" />
                    </div>
                    {streak > 50 && (
                        <div className="flex items-center gap-1">
                            <TrophyIcon className="h-4 w-4 text-purple-500 animate-pulse" />
                            <span className="text-xs text-purple-500 font-bold">ON FIRE!</span>
                        </div>
                    )}
                </div>
                
                {/* QUESTION SECTION */}
                <ResizablePanel>
                <ScrollArea className="h-full">
                    <div className="p-6">
                        <div className="max-w-4xl mx-auto space-y-6">
                            {/* HEADER */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <SparklesIcon className="h-6 w-6 text-purple-500 animate-pulse" />
                                        <h2 className="text-2xl font-semibold tracking-tight bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                                            {selectedQuestion.title}
                                        </h2>
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Choose your language and solve the problem
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Select value={selectedQuestion.id} onValueChange={handleQuestionChange}>
                                        <SelectTrigger className="w-[180px]">
                                            <SelectValue placeholder="Select question" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {CODING_QUESTIONS.map((q) => (
                                                <SelectItem key={q.id} value={q.id}>
                                                    {q.title}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Select value={language} onValueChange={handleLanguageChange}>
                                        <SelectTrigger className="w-[150px]">
                                            {/* SELECT VALUE */}
                                            <SelectValue>
                                                <div className="flex items-center gap-2">
                                                    <CodeIcon className="w-5 h-5 text-blue-500" />
                                                    {LANGUAGES.find((l) => l.id === language)?.name}
                                                </div>
                                            </SelectValue>
                                        </SelectTrigger>
                                        {/* SELECT CONTENT */}
                                        <SelectContent>
                                            {LANGUAGES.map((lang) => (
                                                <SelectItem key={lang.id} value={lang.id}>
                                                    <div className="flex items-center gap-2">
                                                        <CodeIcon className="w-5 h-5 text-blue-500" />
                                                        {lang.name}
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
                                                        {themeOptions.map((t) => (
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
                                            <Button variant="outline" size="icon" className="hover:animate-pulse-glow">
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
                                                        <Label htmlFor="matrix-mode" className="text-sm">Matrix Mode</Label>
                                                        <Switch
                                                            id="matrix-mode"
                                                            checked={matrixMode}
                                                            onCheckedChange={setMatrixMode}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                </div>
                            </div>
                            {/* PROBLEM DESC. */}
                            <Card>
                                <CardHeader className="flex flex-row items-center gap-2">
                                    <BookIcon className="h-5 w-5 text-primary/80" />
                                    <CardTitle>Problem Description</CardTitle>
                                </CardHeader>
                                <CardContent className="text-sm leading-relaxed">
                                    <div className="prose prose-sm dark:prose-invert max-w-none">
                                        <p className="whitespace-pre-line">{selectedQuestion.description}</p>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* PROBLEM EXAMPLES */}
                            <Card>
                                <CardHeader className="flex flex-row items-center gap-2">
                                    <LightbulbIcon className="h-5 w-5 text-yellow-500" />
                                    <CardTitle>Examples</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ScrollArea className="h-full w-full rounded-md border">
                                        <div className="p-4 space-y-4">
                                            {selectedQuestion.examples.map((example, index) => (
                                                <div key={index} className="space-y-2">
                                                    <p className="font-medium text-sm">Example {index + 1}:</p>
                                                    <ScrollArea className="h-full w-full rounded-md">
                                                        <pre className="bg-muted/50 p-3 rounded-lg text-sm font-mono">
                                                            <div>Input: {example.input}</div>
                                                            <div>Output: {example.output}</div>
                                                            {example.explanation && (
                                                                <div className="pt-2 text-muted-foreground">
                                                                    Explanation: {example.explanation}
                                                                </div>
                                                            )}
                                                        </pre>
                                                        <ScrollBar orientation="horizontal" />
                                                    </ScrollArea>
                                                </div>
                                            ))}
                                        </div>
                                        <ScrollBar />
                                    </ScrollArea>
                                </CardContent>
                            </Card>

                            {/* CONSTRAINTS */}
                            {selectedQuestion.constraints && (
                                <Card>
                                    <CardHeader className="flex flex-row items-center gap-2">
                                        <AlertCircleIcon className="h-5 w-5 text-blue-500" />
                                        <CardTitle>Constraints</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <ul className="list-disc list-inside space-y-1.5 text-sm marker:text-muted-foreground">
                                            {selectedQuestion.constraints.map((constraint, index) => (
                                                <li key={index} className="text-muted-foreground">
                                                    {constraint}
                                                </li>
                                            ))}
                                        </ul>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    </div>
                    <ScrollBar />
                </ScrollArea>
            </ResizablePanel>

            <ResizableHandle withHandle />

                {/* CODE EDITOR */}
                <ResizablePanel defaultSize={60} maxSize={100}>
                    <div className="h-full relative group">
                        {/* Creative Border Animation */}
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-10">
                            <div className="absolute inset-[-1px] bg-gradient-to-r from-purple-600 via-blue-600 to-emerald-600 rounded blur-sm animate-gradient" />
                        </div>
                        
                        <Editor
                            height={"100%"}
                            defaultLanguage={language}
                            language={language}
                            theme={theme}
                            value={code}
                            onChange={(value) => setCode(value || "")}
                            onMount={handleEditorDidMount}
                            options={getEditorOptions()}
                        />
                    </div>
                </ResizablePanel>
            </ResizablePanelGroup>
        </>
    );
}
export default CodeEditor;