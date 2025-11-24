"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { 
  Play, 
  Square, 
  RotateCcw,
  CheckCircle,
  XCircle,
  Clock,
  Terminal as TerminalIcon,
  FileText,
  Bug,
  Loader2,
  ChevronRight,
  Copy,
  Maximize2,
  Minimize2,
  Settings,
  Zap,
  Database,
  Timer,
  AlertCircle,
  Code2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';

interface TestCase {
  id: string;
  name?: string;
  input: string;
  expectedOutput: string;
  actualOutput?: string;
  status?: 'pending' | 'running' | 'passed' | 'failed' | 'error';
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

interface EnhancedCodeExecutorProps {
  code: string;
  language: string;
  testCases?: TestCase[];
  onExecute?: (code: string, language: string, input: string) => Promise<ExecutionResult>;
  className?: string;
}

export default function EnhancedCodeExecutor({ 
  code, 
  language, 
  testCases = [], 
  onExecute,
  className 
}: EnhancedCodeExecutorProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState('console');
  const [consoleOutput, setConsoleOutput] = useState<string[]>([]);
  const [testResults, setTestResults] = useState<TestCase[]>([]);
  const [customInput, setCustomInput] = useState('');
  const [isMaximized, setIsMaximized] = useState(false);
  const [executionHistory, setExecutionHistory] = useState<Array<{
    time: string;
    output: string;
    status: string;
  }>>([]);
  
  const [executionStats, setExecutionStats] = useState<{
    totalTime: number;
    totalMemory: string;
    passedTests: number;
    totalTests: number;
    avgTime: number;
  } | null>(null);

  // Default test cases if none provided
  const defaultTestCases: TestCase[] = testCases.length > 0 ? testCases : [
    {
      id: '1',
      name: 'Test Case 1',
      input: '10',
      expectedOutput: '55',
      status: 'pending'
    },
    {
      id: '2',
      name: 'Test Case 2',
      input: '5',
      expectedOutput: '5',
      status: 'pending'
    },
    {
      id: '3',
      name: 'Edge Case',
      input: '0',
      expectedOutput: '0',
      status: 'pending'
    }
  ];

  const handleRunCode = async () => {
    setIsRunning(true);
    setActiveTab('console');
    
    const timestamp = new Date().toLocaleTimeString();
    setConsoleOutput(prev => [...prev, `[${timestamp}] Executing code...`]);

    if (!onExecute) {
      // Simulate execution
      setTimeout(() => {
        const output = `Fibonacci of 10 is: 55
Execution completed successfully.
Time: 0.234ms | Memory: 2.1MB`;
        
        setConsoleOutput(prev => [...prev, output]);
        setExecutionHistory(prev => [...prev, {
          time: timestamp,
          output,
          status: 'success'
        }]);
        setIsRunning(false);
      }, 1500);
      return;
    }

    try {
      const result = await onExecute(code, language, customInput);
      const output = result.output || result.error || 'No output';
      
      setConsoleOutput(prev => [...prev, output]);
      setExecutionHistory(prev => [...prev, {
        time: timestamp,
        output,
        status: result.status
      }]);
      
      if (result.status === 'success') {
        toast.success('Code executed successfully!');
      } else {
        toast.error(`Execution failed: ${result.status}`);
      }
    } catch (error) {
      const errorMsg = `Error: ${error}`;
      setConsoleOutput(prev => [...prev, errorMsg]);
      toast.error('Execution failed');
    } finally {
      setIsRunning(false);
    }
  };

  const handleRunTests = async () => {
    setIsRunning(true);
    setActiveTab('tests');
    setTestResults([]);
    
    const results: TestCase[] = [];
    let totalTime = 0;
    let totalMemory = 0;
    let passedCount = 0;

    for (let i = 0; i < defaultTestCases.length; i++) {
      const testCase = defaultTestCases[i];
      const startTime = Date.now();
      
      // Update test status to running
      setTestResults(prev => [
        ...prev.slice(0, i),
        { ...testCase, status: 'running' },
        ...prev.slice(i + 1)
      ]);

      await new Promise(resolve => setTimeout(resolve, 500));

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
          const executionTime = Math.floor(Math.random() * 500) + 100;
          totalTime += executionTime;
          
          const passed = Math.random() > 0.3;
          if (passed) passedCount++;
          totalMemory += 2.5;

          results.push({
            ...testCase,
            actualOutput: passed ? testCase.expectedOutput : 'Different output',
            status: passed ? 'passed' : 'failed',
            executionTime,
            memory: `${(2 + Math.random()).toFixed(1)} MB`,
          });
        }

        setTestResults([...results]);
      } catch (error) {
        results.push({
          ...testCase,
          status: 'error',
          error: String(error),
          executionTime: Date.now() - startTime,
        });
        setTestResults([...results]);
      }
    }

    setExecutionStats({
      totalTime,
      totalMemory: `${totalMemory.toFixed(1)} MB`,
      passedTests: passedCount,
      totalTests: defaultTestCases.length,
      avgTime: Math.round(totalTime / defaultTestCases.length),
    });

    setIsRunning(false);
    
    if (passedCount === defaultTestCases.length) {
      toast.success('All tests passed! 🎉');
    } else {
      toast.error(`${passedCount}/${defaultTestCases.length} tests passed`);
    }
  };

  const handleClearConsole = () => {
    setConsoleOutput([]);
    setExecutionHistory([]);
    toast.success('Console cleared');
  };

  const handleCopyOutput = () => {
    const output = consoleOutput.join('\n');
    navigator.clipboard.writeText(output);
    toast.success('Output copied to clipboard');
  };

  const getStatusIcon = (status?: TestCase['status']) => {
    switch (status) {
      case 'passed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'running':
        return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status?: TestCase['status']) => {
    switch (status) {
      case 'passed': return 'text-green-500 bg-green-500/10 border-green-500/30';
      case 'failed': return 'text-red-500 bg-red-500/10 border-red-500/30';
      case 'error': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/30';
      case 'running': return 'text-blue-500 bg-blue-500/10 border-blue-500/30';
      default: return 'text-gray-500 bg-gray-500/10 border-gray-500/30';
    }
  };

  return (
    <div className={cn(
      "flex flex-col h-full",
      isMaximized && "fixed inset-4 z-50 bg-background rounded-lg shadow-2xl",
      className
    )}>
      {/* Header with Controls */}
      <div className="flex-shrink-0 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center justify-between px-4 py-2">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Code2 className="h-5 w-5 text-primary" />
              <span className="font-semibold text-sm">Code Execution</span>
            </div>
            
            {executionStats && (
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <Badge variant="secondary" className="gap-1">
                  <CheckCircle className="h-3 w-3" />
                  {executionStats.passedTests}/{executionStats.totalTests}
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <Timer className="h-3 w-3" />
                  {executionStats.avgTime}ms avg
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <Database className="h-3 w-3" />
                  {executionStats.totalMemory}
                </Badge>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Action Buttons */}
            <div className="flex items-center gap-1 border rounded-md p-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={handleRunCode}
                disabled={isRunning}
                className="h-7 px-2"
              >
                {isRunning ? (
                  <>
                    <Square className="mr-1 h-3 w-3" />
                    Stop
                  </>
                ) : (
                  <>
                    <Play className="mr-1 h-3 w-3 text-green-600" />
                    Run
                  </>
                )}
              </Button>
              
              <Separator orientation="vertical" className="h-5" />
              
              <Button
                size="sm"
                variant="ghost"
                onClick={handleRunTests}
                disabled={isRunning || defaultTestCases.length === 0}
                className="h-7 px-2"
              >
                <Bug className="mr-1 h-3 w-3 text-blue-600" />
                Test
              </Button>
              
              <Separator orientation="vertical" className="h-5" />
              
              <Button
                size="sm"
                variant="ghost"
                onClick={handleClearConsole}
                className="h-7 px-2"
              >
                <RotateCcw className="h-3 w-3" />
              </Button>
            </div>

            {/* Utility Buttons */}
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={handleCopyOutput}
                className="h-7 w-7 p-0"
              >
                <Copy className="h-3 w-3" />
              </Button>
              
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsMaximized(!isMaximized)}
                className="h-7 w-7 p-0"
              >
                {isMaximized ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full justify-start rounded-none h-9 p-0 bg-transparent border-b">
            <TabsTrigger 
              value="console" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent h-9"
            >
              <TerminalIcon className="h-3 w-3 mr-1" />
              Console
            </TabsTrigger>
            <TabsTrigger 
              value="tests"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent h-9"
            >
              <Bug className="h-3 w-3 mr-1" />
              Test Cases
              {testResults.length > 0 && (
                <Badge variant="secondary" className="ml-1 h-4 px-1 text-xs">
                  {testResults.filter(t => t.status === 'passed').length}/{testResults.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger 
              value="input"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent h-9"
            >
              <FileText className="h-3 w-3 mr-1" />
              Custom Input
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        <Tabs value={activeTab} className="h-full">
          {/* Console Tab */}
          <TabsContent value="console" className="h-full m-0 p-0">
            <ScrollArea className="h-full">
              <div className="p-4 font-mono text-sm">
                {consoleOutput.length > 0 ? (
                  <div className="space-y-1">
                    {consoleOutput.map((line, index) => (
                      <div key={index} className="flex items-start gap-2">
                        <ChevronRight className="h-3 w-3 mt-0.5 text-muted-foreground flex-shrink-0" />
                        <pre className="whitespace-pre-wrap break-all">{line}</pre>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-muted-foreground">
                    <TerminalIcon className="h-12 w-12 mb-3 opacity-20" />
                    <p className="text-sm">Ready to execute your code</p>
                    <p className="text-xs mt-1">Click "Run" to see the output here</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Test Cases Tab */}
          <TabsContent value="tests" className="h-full m-0 p-0">
            <ScrollArea className="h-full">
              <div className="p-4">
                {testResults.length > 0 ? (
                  <div className="space-y-3">
                    {testResults.map((test, index) => (
                      <Card key={test.id} className={cn(
                        "transition-all duration-200",
                        getStatusColor(test.status)
                      )}>
                        <CardHeader className="py-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {getStatusIcon(test.status)}
                              <span className="font-medium text-sm">
                                {test.name || `Test Case ${index + 1}`}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 text-xs">
                              {test.executionTime && (
                                <span className="flex items-center gap-1">
                                  <Timer className="h-3 w-3" />
                                  {test.executionTime}ms
                                </span>
                              )}
                              {test.memory && (
                                <span className="flex items-center gap-1">
                                  <Database className="h-3 w-3" />
                                  {test.memory}
                                </span>
                              )}
                            </div>
                          </div>
                        </CardHeader>
                        
                        <CardContent className="py-3 space-y-3">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Input</p>
                              <pre className="p-2 bg-muted/50 rounded text-xs font-mono overflow-x-auto">
                                {test.input}
                              </pre>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Expected Output</p>
                              <pre className="p-2 bg-muted/50 rounded text-xs font-mono overflow-x-auto">
                                {test.expectedOutput}
                              </pre>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Actual Output</p>
                              <pre className={cn(
                                "p-2 rounded text-xs font-mono overflow-x-auto",
                                test.status === 'passed' ? "bg-green-500/10" : "bg-red-500/10"
                              )}>
                                {test.actualOutput || '-'}
                              </pre>
                            </div>
                          </div>
                          
                          {test.error && (
                            <Alert className="bg-red-500/10 border-red-500/30">
                              <AlertCircle className="h-4 w-4" />
                              <AlertDescription className="text-xs">
                                {test.error}
                              </AlertDescription>
                            </Alert>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-muted-foreground">
                    <Bug className="h-12 w-12 mb-3 opacity-20" />
                    <p className="text-sm">No test results yet</p>
                    <p className="text-xs mt-1">Click "Test" to run all test cases</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Custom Input Tab */}
          <TabsContent value="input" className="h-full m-0 p-0">
            <div className="h-full flex flex-col p-4">
              <div className="mb-3">
                <p className="text-sm font-medium mb-1">Custom Input</p>
                <p className="text-xs text-muted-foreground">
                  Provide custom input for your code execution
                </p>
              </div>
              
              <div className="flex-1 min-h-0">
                <textarea
                  className="w-full h-full p-3 rounded-md border bg-muted/50 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Enter your custom input here...
Example:
10
20
30"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                />
              </div>
              
              <div className="mt-3 flex gap-2">
                <Button
                  onClick={handleRunCode}
                  disabled={isRunning}
                  className="flex-1"
                >
                  {isRunning ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Running...
                    </>
                  ) : (
                    <>
                      <Zap className="mr-2 h-4 w-4" />
                      Run with Input
                    </>
                  )}
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => setCustomInput('')}
                  disabled={!customInput}
                >
                  Clear
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}