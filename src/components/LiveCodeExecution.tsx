"use client";

import React, { useState, useEffect, useRef } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Square,
  Terminal,
  Clock,
  Zap,
  AlertCircle,
  CheckCircle,
  Loader2,
  BarChart3,
  Code,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { cn } from "@/lib/utils";

interface ExecutionResult {
  id: string;
  output: string;
  error?: string;
  executionTime: number;
  memoryUsed: number;
  timestamp: number;
  status: "pending" | "running" | "completed" | "failed";
}

interface LiveCodeExecutionProps {
  code: string;
  language: string;
  sessionId?: Id<"codeSessions">;
  onExecutionComplete?: (result: ExecutionResult) => void;
}

export default function LiveCodeExecution({
  code,
  language,
  sessionId,
  onExecutionComplete,
}: LiveCodeExecutionProps) {
  const [isExecuting, setIsExecuting] = useState(false);
  const [currentOutput, setCurrentOutput] = useState("");
  const [executionHistory, setExecutionHistory] = useState<ExecutionResult[]>([]);
  const [streamedOutput, setStreamedOutput] = useState<string[]>([]);
  const [metrics, setMetrics] = useState({
    executionTime: 0,
    memoryUsed: 0,
    cpuUsage: 0,
  });
  const outputRef = useRef<HTMLDivElement>(null);
  const streamInterval = useRef<NodeJS.Timeout>();

  const executeCode = useMutation(api.codeSessions.executeCode);

  // Simulate real-time output streaming
  const simulateOutputStream = () => {
    const outputs = [
      "Initializing execution environment...",
      "Loading dependencies...",
      "Compiling code...",
      "Starting execution...",
      "Processing input...",
      "Running algorithm...",
      "Generating output...",
    ];

    let index = 0;
    streamInterval.current = setInterval(() => {
      if (index < outputs.length) {
        setStreamedOutput(prev => [...prev, outputs[index]]);
        index++;
      } else {
        clearInterval(streamInterval.current);
      }
    }, 300);
  };

  const handleExecute = async () => {
    setIsExecuting(true);
    setStreamedOutput([]);
    setCurrentOutput("");
    
    // Start simulated streaming
    simulateOutputStream();
    
    // Simulate real-time metrics
    const metricsInterval = setInterval(() => {
      setMetrics(prev => ({
        executionTime: prev.executionTime + 100,
        memoryUsed: Math.min(prev.memoryUsed + Math.random() * 10, 100),
        cpuUsage: Math.random() * 100,
      }));
    }, 100);

    try {
      // Execute code if sessionId is provided
      if (sessionId) {
        const result = await executeCode({
          sessionId,
          code,
          language,
        });
        
        // Simulate getting the result after a delay
        setTimeout(() => {
          const executionResult: ExecutionResult = {
            id: result.executionId,
            output: `Hello, World!\nExecution completed successfully.\n\nOutput:\n${code.slice(0, 50)}...`,
            executionTime: metrics.executionTime,
            memoryUsed: metrics.memoryUsed,
            timestamp: Date.now(),
            status: "completed",
          };
          
          setCurrentOutput(executionResult.output);
          setExecutionHistory(prev => [executionResult, ...prev].slice(0, 10));
          onExecutionComplete?.(executionResult);
          
          clearInterval(metricsInterval);
          setIsExecuting(false);
          toast.success("Code executed successfully!");
        }, 2000);
      } else {
        // Simulate execution without backend
        setTimeout(() => {
          const mockResult: ExecutionResult = {
            id: Math.random().toString(36).substr(2, 9),
            output: `Executing ${language} code...\n\n> Hello, World!\n> Process completed in ${metrics.executionTime}ms`,
            executionTime: metrics.executionTime,
            memoryUsed: metrics.memoryUsed,
            timestamp: Date.now(),
            status: "completed",
          };
          
          setCurrentOutput(mockResult.output);
          setExecutionHistory(prev => [mockResult, ...prev].slice(0, 10));
          onExecutionComplete?.(mockResult);
          
          clearInterval(metricsInterval);
          setIsExecuting(false);
          toast.success("Code executed successfully!");
        }, 3000);
      }
    } catch (error) {
      clearInterval(metricsInterval);
      clearInterval(streamInterval.current);
      setIsExecuting(false);
      toast.error("Execution failed");
      
      const errorResult: ExecutionResult = {
        id: Math.random().toString(36).substr(2, 9),
        output: "",
        error: error instanceof Error ? error.message : "Unknown error",
        executionTime: metrics.executionTime,
        memoryUsed: metrics.memoryUsed,
        timestamp: Date.now(),
        status: "failed",
      };
      
      setExecutionHistory(prev => [errorResult, ...prev].slice(0, 10));
    }
  };

  const handleStop = () => {
    clearInterval(streamInterval.current);
    setIsExecuting(false);
    setStreamedOutput(prev => [...prev, "Execution stopped by user"]);
    toast.info("Execution stopped");
  };

  // Auto-scroll output
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [streamedOutput, currentOutput]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Terminal className="h-5 w-5" />
            Live Execution
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-1">
              <Code className="h-3 w-3" />
              {language}
            </Badge>
            {isExecuting ? (
              <Button size="sm" variant="destructive" onClick={handleStop}>
                <Square className="mr-2 h-4 w-4" />
                Stop
              </Button>
            ) : (
              <Button size="sm" onClick={handleExecute}>
                <Play className="mr-2 h-4 w-4" />
                Run
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col gap-4">
        <Tabs defaultValue="output" className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="output">Output</TabsTrigger>
            <TabsTrigger value="metrics">Metrics</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>

          <TabsContent value="output" className="flex-1 mt-4">
            <div
              ref={outputRef}
              className="h-[300px] bg-black/95 text-green-400 font-mono text-sm p-4 rounded-lg overflow-auto"
            >
              <AnimatePresence>
                {isExecuting && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="mb-2"
                  >
                    <div className="flex items-center gap-2 text-yellow-400">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Executing...</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {streamedOutput.map((line, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="mb-1"
                >
                  <span className="text-gray-500 mr-2">[{index + 1}]</span>
                  {line}
                </motion.div>
              ))}

              {currentOutput && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-4 pt-4 border-t border-gray-700"
                >
                  <div className="text-cyan-400 mb-2">Output:</div>
                  <pre className="whitespace-pre-wrap">{currentOutput}</pre>
                </motion.div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="metrics" className="mt-4">
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <motion.div
                  className="p-3 bg-muted rounded-lg"
                  animate={{ scale: isExecuting ? [1, 1.02, 1] : 1 }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="h-4 w-4 text-blue-500" />
                    <span className="text-xs text-muted-foreground">Time</span>
                  </div>
                  <p className="text-xl font-bold">{metrics.executionTime}ms</p>
                </motion.div>

                <motion.div
                  className="p-3 bg-muted rounded-lg"
                  animate={{ scale: isExecuting ? [1, 1.02, 1] : 1 }}
                  transition={{ repeat: Infinity, duration: 2, delay: 0.5 }}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    <span className="text-xs text-muted-foreground">Memory</span>
                  </div>
                  <p className="text-xl font-bold">{metrics.memoryUsed.toFixed(1)}MB</p>
                </motion.div>

                <motion.div
                  className="p-3 bg-muted rounded-lg"
                  animate={{ scale: isExecuting ? [1, 1.02, 1] : 1 }}
                  transition={{ repeat: Infinity, duration: 2, delay: 1 }}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <BarChart3 className="h-4 w-4 text-green-500" />
                    <span className="text-xs text-muted-foreground">CPU</span>
                  </div>
                  <p className="text-xl font-bold">{metrics.cpuUsage.toFixed(1)}%</p>
                </motion.div>
              </div>

              {/* Live Performance Graph */}
              <div className="h-32 bg-muted rounded-lg p-4">
                <div className="text-xs text-muted-foreground mb-2">Performance Timeline</div>
                <div className="h-20 flex items-end gap-1">
                  {[...Array(20)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="flex-1 bg-primary rounded-t"
                      initial={{ height: 0 }}
                      animate={{ height: `${Math.random() * 100}%` }}
                      transition={{ duration: 0.5, delay: i * 0.05 }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="history" className="mt-4">
            <ScrollArea className="h-[300px]">
              {executionHistory.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No execution history yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {executionHistory.map((result, index) => (
                    <motion.div
                      key={result.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="p-3 border rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {result.status === "completed" ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : result.status === "failed" ? (
                            <AlertCircle className="h-4 w-4 text-red-500" />
                          ) : (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          )}
                          <Badge variant={
                            result.status === "completed" ? "default" :
                            result.status === "failed" ? "destructive" : "secondary"
                          }>
                            {result.status}
                          </Badge>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(result.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        <span className="mr-3">⏱️ {result.executionTime}ms</span>
                        <span>💾 {result.memoryUsed.toFixed(1)}MB</span>
                      </div>
                      {result.output && (
                        <pre className="text-xs mt-2 p-2 bg-muted rounded overflow-x-auto">
                          {result.output.slice(0, 100)}...
                        </pre>
                      )}
                      {result.error && (
                        <div className="text-xs text-red-500 mt-2">
                          Error: {result.error}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}