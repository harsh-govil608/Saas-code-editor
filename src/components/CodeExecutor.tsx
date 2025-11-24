import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { Loader2, PlayIcon, CheckCircleIcon, XCircleIcon, ClockIcon, TerminalIcon, FileTextIcon, BugIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  actualOutput?: string;
  status?: 'pending' | 'running' | 'passed' | 'failed';
  executionTime?: number;
  memory?: string;
  error?: string;
}

interface ExecutionResult {
  output: string;
  error?: string;
  executionTime: number;
  memory: string;
  status: 'success' | 'error' | 'timeout' | 'memory_exceeded';
}

interface CodeExecutorProps {
  code: string;
  language: string;
  testCases?: TestCase[];
  onExecute?: (code: string, language: string, input: string) => Promise<ExecutionResult>;
}

export default function CodeExecutor({ code, language, testCases = [], onExecute }: CodeExecutorProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState('console');
  const [consoleOutput, setConsoleOutput] = useState('');
  const [testResults, setTestResults] = useState<TestCase[]>([]);
  const [customInput, setCustomInput] = useState('');
  const [executionStats, setExecutionStats] = useState<{
    totalTime: number;
    totalMemory: string;
    passedTests: number;
    totalTests: number;
  } | null>(null);

  const handleRunCode = async () => {
    if (!onExecute) {
      // Simulate execution if no handler provided
      setIsRunning(true);
      setConsoleOutput('Running code...\n');
      
      setTimeout(() => {
        setConsoleOutput(prev => prev + 'Hello, World!\nExecution completed successfully.');
        setIsRunning(false);
      }, 1500);
      return;
    }

    setIsRunning(true);
    setConsoleOutput('');
    setTestResults([]);

    try {
      const result = await onExecute(code, language, customInput);
      setConsoleOutput(result.output || result.error || 'No output');
      
      if (result.status === 'success') {
        setActiveTab('console');
      }
    } catch (error) {
      setConsoleOutput(`Error: ${error}`);
    } finally {
      setIsRunning(false);
    }
  };

  const handleRunTests = async () => {
    if (testCases.length === 0) {
      setConsoleOutput('No test cases available.');
      return;
    }

    setIsRunning(true);
    setTestResults([]);
    setActiveTab('tests');
    
    const results: TestCase[] = [];
    let totalTime = 0;
    let passedCount = 0;

    for (const testCase of testCases) {
      const startTime = Date.now();
      
      // Update test status to running
      setTestResults(prev => [
        ...prev,
        { ...testCase, status: 'running' }
      ]);

      try {
        if (onExecute) {
          const result = await onExecute(code, language, testCase.input);
          const executionTime = Date.now() - startTime;
          totalTime += executionTime;

          const passed = result.output.trim() === testCase.expectedOutput.trim();
          if (passed) passedCount++;

          results.push({
            ...testCase,
            actualOutput: result.output,
            status: passed ? 'passed' : 'failed',
            executionTime,
            memory: result.memory,
            error: result.error,
          });
        } else {
          // Simulate test execution
          await new Promise(resolve => setTimeout(resolve, 500));
          const executionTime = Date.now() - startTime;
          totalTime += executionTime;
          
          const passed = Math.random() > 0.3;
          if (passed) passedCount++;

          results.push({
            ...testCase,
            actualOutput: passed ? testCase.expectedOutput : 'Different output',
            status: passed ? 'passed' : 'failed',
            executionTime,
            memory: '2.5 MB',
          });
        }

        setTestResults([...results]);
      } catch (error) {
        results.push({
          ...testCase,
          status: 'failed',
          error: String(error),
          executionTime: Date.now() - startTime,
        });
        setTestResults([...results]);
      }
    }

    setExecutionStats({
      totalTime,
      totalMemory: '10.2 MB',
      passedTests: passedCount,
      totalTests: testCases.length,
    });

    setIsRunning(false);
  };

  const getStatusIcon = (status?: TestCase['status']) => {
    switch (status) {
      case 'passed':
        return <CheckCircleIcon className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircleIcon className="h-4 w-4 text-red-500" />;
      case 'running':
        return <Loader2 className="h-4 w-4 animate-spin" />;
      default:
        return <ClockIcon className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status?: TestCase['status']) => {
    switch (status) {
      case 'passed':
        return <Badge className="bg-green-500/10 text-green-500 hover:bg-green-500/20">Passed</Badge>;
      case 'failed':
        return <Badge className="bg-red-500/10 text-red-500 hover:bg-red-500/20">Failed</Badge>;
      case 'running':
        return <Badge className="bg-blue-500/10 text-blue-500 hover:bg-blue-500/20">Running</Badge>;
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex-shrink-0 pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <TerminalIcon className="h-5 w-5" />
            Code Execution
          </CardTitle>
          <div className="flex items-center gap-2">
            {executionStats && (
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <CheckCircleIcon className="h-4 w-4 text-green-500" />
                  {executionStats.passedTests}/{executionStats.totalTests}
                </span>
                <span>{executionStats.totalTime}ms</span>
                <span>{executionStats.totalMemory}</span>
              </div>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={handleRunCode}
              disabled={isRunning}
            >
              {isRunning ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Running
                </>
              ) : (
                <>
                  <PlayIcon className="mr-2 h-4 w-4" />
                  Run Code
                </>
              )}
            </Button>
            {testCases.length > 0 && (
              <Button
                size="sm"
                onClick={handleRunTests}
                disabled={isRunning}
              >
                {isRunning ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Testing
                  </>
                ) : (
                  <>
                    <BugIcon className="mr-2 h-4 w-4" />
                    Run Tests
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 overflow-hidden p-0">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <TabsList className="mx-4 grid w-fit grid-cols-3">
            <TabsTrigger value="console" className="gap-2">
              <TerminalIcon className="h-4 w-4" />
              Console
            </TabsTrigger>
            <TabsTrigger value="tests" className="gap-2">
              <BugIcon className="h-4 w-4" />
              Test Cases
            </TabsTrigger>
            <TabsTrigger value="input" className="gap-2">
              <FileTextIcon className="h-4 w-4" />
              Custom Input
            </TabsTrigger>
          </TabsList>

          <TabsContent value="console" className="flex-1 m-0 p-4">
            <ScrollArea className="h-full">
              <pre className="font-mono text-sm whitespace-pre-wrap">
                {consoleOutput || (
                  <span className="text-muted-foreground">
                    Click &quot;Run Code&quot; to execute your solution...
                  </span>
                )}
              </pre>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="tests" className="flex-1 m-0 p-4">
            <ScrollArea className="h-full">
              {testResults.length > 0 ? (
                <div className="space-y-3">
                  {testResults.map((test, index) => (
                    <Card key={test.id} className={cn(
                      "transition-all",
                      test.status === 'running' && "border-blue-500/50",
                      test.status === 'passed' && "border-green-500/30",
                      test.status === 'failed' && "border-red-500/30"
                    )}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(test.status)}
                            <span className="font-medium">Test Case {index + 1}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {test.executionTime && (
                              <span className="text-xs text-muted-foreground">
                                {test.executionTime}ms
                              </span>
                            )}
                            {test.memory && (
                              <span className="text-xs text-muted-foreground">
                                {test.memory}
                              </span>
                            )}
                            {getStatusBadge(test.status)}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">Input:</span>
                            <pre className="mt-1 p-2 bg-muted/50 rounded font-mono">
                              {test.input}
                            </pre>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Expected:</span>
                            <pre className="mt-1 p-2 bg-muted/50 rounded font-mono">
                              {test.expectedOutput}
                            </pre>
                          </div>
                          {test.actualOutput && (
                            <div>
                              <span className="text-muted-foreground">Actual:</span>
                              <pre className={cn(
                                "mt-1 p-2 rounded font-mono",
                                test.status === 'passed' ? "bg-green-500/10" : "bg-red-500/10"
                              )}>
                                {test.actualOutput}
                              </pre>
                            </div>
                          )}
                          {test.error && (
                            <Alert className="bg-red-500/10 border-red-500/30">
                              <AlertDescription className="text-sm">
                                {test.error}
                              </AlertDescription>
                            </Alert>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <BugIcon className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>No test results yet.</p>
                  <p className="text-sm mt-1">Click &quot;Run Tests&quot; to execute test cases.</p>
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="input" className="flex-1 m-0 p-4">
            <div className="h-full flex flex-col gap-3">
              <div className="text-sm text-muted-foreground">
                Provide custom input for your code:
              </div>
              <textarea
                className="flex-1 w-full p-3 rounded-md border bg-background font-mono text-sm resize-none"
                placeholder="Enter your custom input here..."
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
              />
              <Button
                onClick={handleRunCode}
                disabled={isRunning}
                className="w-full"
              >
                {isRunning ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Running with Custom Input
                  </>
                ) : (
                  <>
                    <PlayIcon className="mr-2 h-4 w-4" />
                    Run with Custom Input
                  </>
                )}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}