"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Sparkles, 
  Code, 
  Lightbulb, 
  Zap, 
  Brain,
  FileText,
  Bug,
  CheckCircle,
  AlertCircle,
  Loader2,
  Copy,
  RefreshCw,
  Settings
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Suggestion {
  id: string;
  type: 'completion' | 'refactor' | 'fix' | 'explanation' | 'documentation';
  title: string;
  description: string;
  code?: string;
  confidence: number;
  language?: string;
}

interface AICodeCompletionProps {
  code: string;
  language: string;
  cursorPosition?: { line: number; column: number };
  onApplySuggestion: (suggestion: Suggestion) => void;
}

export default function AICodeCompletion({ 
  code, 
  language, 
  cursorPosition,
  onApplySuggestion 
}: AICodeCompletionProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState<Suggestion | null>(null);
  const [aiMode, setAiMode] = useState<'auto' | 'manual'>('auto');
  const [activeTab, setActiveTab] = useState('suggestions');
  const debounceRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // AI Models configuration
  const [selectedModel, setSelectedModel] = useState('gpt-4');
  const models = [
    { id: 'gpt-4', name: 'GPT-4', speed: 'Slower', accuracy: 'Highest' },
    { id: 'gpt-3.5', name: 'GPT-3.5', speed: 'Fast', accuracy: 'High' },
    { id: 'codex', name: 'Codex', speed: 'Fastest', accuracy: 'Good' },
    { id: 'local', name: 'Local Model', speed: 'Instant', accuracy: 'Basic' }
  ];

  // Generate AI suggestions based on code context
  const generateSuggestions = useCallback(async () => {
    setIsLoading(true);
    
    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 1000));

    const newSuggestions: Suggestion[] = [
      {
        id: '1',
        type: 'completion',
        title: 'Complete function implementation',
        description: 'AI suggests completing the fibonacci function with memoization',
        code: `const fibMemo = {};
function fibonacci(n: number): number {
  if (n <= 1) return n;
  if (fibMemo[n]) return fibMemo[n];
  fibMemo[n] = fibonacci(n - 1) + fibonacci(n - 2);
  return fibMemo[n];
}`,
        confidence: 0.95,
        language
      },
      {
        id: '2',
        type: 'refactor',
        title: 'Optimize with dynamic programming',
        description: 'Convert recursive solution to iterative for better performance',
        code: `function fibonacci(n: number): number {
  if (n <= 1) return n;
  let prev = 0, curr = 1;
  for (let i = 2; i <= n; i++) {
    [prev, curr] = [curr, prev + curr];
  }
  return curr;
}`,
        confidence: 0.92,
        language
      },
      {
        id: '3',
        type: 'fix',
        title: 'Add input validation',
        description: 'Handle edge cases and invalid inputs',
        code: `function fibonacci(n: number): number {
  if (typeof n !== 'number' || n < 0 || !Number.isInteger(n)) {
    throw new Error('Input must be a non-negative integer');
  }
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}`,
        confidence: 0.88,
        language
      },
      {
        id: '4',
        type: 'documentation',
        title: 'Generate JSDoc comments',
        description: 'Add comprehensive documentation',
        code: `/**
 * Calculates the nth Fibonacci number
 * @param {number} n - The position in the Fibonacci sequence
 * @returns {number} The Fibonacci number at position n
 * @throws {Error} If n is not a non-negative integer
 * @example
 * fibonacci(10) // Returns 55
 * fibonacci(0)  // Returns 0
 * fibonacci(1)  // Returns 1
 */
function fibonacci(n: number): number {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}`,
        confidence: 0.90,
        language
      },
      {
        id: '5',
        type: 'explanation',
        title: 'Code explanation',
        description: 'This is a recursive implementation of the Fibonacci sequence. Each number is the sum of the two preceding ones.',
        confidence: 1.00,
        language
      }
    ];

    setSuggestions(newSuggestions);
    setIsLoading(false);
  }, [code, language]);

  // Auto-generate suggestions when code changes
  useEffect(() => {
    if (aiMode === 'auto' && code) {
      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        generateSuggestions();
      }, 2000); // Wait 2 seconds after user stops typing
    }
    return () => clearTimeout(debounceRef.current);
  }, [code, aiMode, generateSuggestions]);

  const handleApplySuggestion = (suggestion: Suggestion) => {
    onApplySuggestion(suggestion);
    toast.success(`Applied: ${suggestion.title}`);
  };

  const copySuggestion = (suggestion: Suggestion) => {
    if (suggestion.code) {
      navigator.clipboard.writeText(suggestion.code);
      toast.success('Code copied to clipboard!');
    }
  };

  const getTypeIcon = (type: Suggestion['type']) => {
    switch (type) {
      case 'completion': return <Zap className="h-4 w-4" />;
      case 'refactor': return <RefreshCw className="h-4 w-4" />;
      case 'fix': return <Bug className="h-4 w-4" />;
      case 'documentation': return <FileText className="h-4 w-4" />;
      case 'explanation': return <Lightbulb className="h-4 w-4" />;
      default: return <Code className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: Suggestion['type']) => {
    switch (type) {
      case 'completion': return 'text-blue-500';
      case 'refactor': return 'text-purple-500';
      case 'fix': return 'text-red-500';
      case 'documentation': return 'text-green-500';
      case 'explanation': return 'text-yellow-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* AI Header */}
      <div className="border-b px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            <span className="font-semibold">AI Code Assistant</span>
            <Badge variant={aiMode === 'auto' ? 'default' : 'secondary'}>
              {aiMode === 'auto' ? 'Auto' : 'Manual'}
            </Badge>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setAiMode(aiMode === 'auto' ? 'manual' : 'auto')}
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>

        {/* Model Selector */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-muted-foreground">Model:</span>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="px-2 py-1 rounded border bg-background text-xs"
          >
            {models.map(model => (
              <option key={model.id} value={model.id}>
                {model.name} ({model.speed}, {model.accuracy})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* AI Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="mx-4 mt-2">
          <TabsTrigger value="suggestions" className="flex-1">
            <Sparkles className="mr-1 h-3 w-3" />
            Suggestions
          </TabsTrigger>
          <TabsTrigger value="inline" className="flex-1">
            <Code className="mr-1 h-3 w-3" />
            Inline
          </TabsTrigger>
          <TabsTrigger value="chat" className="flex-1">
            <Brain className="mr-1 h-3 w-3" />
            Chat
          </TabsTrigger>
        </TabsList>

        <TabsContent value="suggestions" className="flex-1 px-4 pb-4">
          <ScrollArea className="h-full">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : suggestions.length > 0 ? (
              <div className="space-y-3">
                {suggestions.map(suggestion => (
                  <Card
                    key={suggestion.id}
                    className="p-3 cursor-pointer hover:bg-accent transition-colors"
                    onClick={() => setSelectedSuggestion(suggestion)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className={getTypeColor(suggestion.type)}>
                          {getTypeIcon(suggestion.type)}
                        </div>
                        <span className="font-medium text-sm">{suggestion.title}</span>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {Math.round(suggestion.confidence * 100)}%
                      </Badge>
                    </div>
                    
                    <p className="text-xs text-muted-foreground mb-2">
                      {suggestion.description}
                    </p>

                    {suggestion.code && (
                      <div className="relative group">
                        <pre className="text-xs bg-secondary p-2 rounded overflow-x-auto">
                          <code>{suggestion.code.slice(0, 150)}...</code>
                        </pre>
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              copySuggestion(suggestion);
                            }}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2 mt-2">
                      <Button
                        size="sm"
                        variant="default"
                        className="text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleApplySuggestion(suggestion);
                        }}
                      >
                        Apply
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSuggestion(suggestion);
                        }}
                      >
                        View Details
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Brain className="h-12 w-12 mx-auto mb-3 opacity-20" />
                <p className="text-sm">No suggestions yet</p>
                <p className="text-xs mt-1">Start typing to get AI suggestions</p>
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-4"
                  onClick={generateSuggestions}
                >
                  Generate Suggestions
                </Button>
              </div>
            )}
          </ScrollArea>
        </TabsContent>

        <TabsContent value="inline" className="flex-1 px-4 pb-4">
          <div className="space-y-3">
            <div className="p-3 bg-secondary rounded">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-4 w-4 text-yellow-500" />
                <span className="font-medium text-sm">Inline Completions</span>
                <Badge variant="default" className="text-xs">Active</Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                AI automatically suggests code completions as you type. Press Tab to accept.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between py-2">
                <span className="text-xs">Auto-complete variables</span>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-xs">Complete function calls</span>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-xs">Suggest imports</span>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-xs">Generate boilerplate</span>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="chat" className="flex-1 flex flex-col px-4 pb-4">
          <ScrollArea className="flex-1 mb-3">
            <div className="space-y-3">
              <div className="bg-secondary p-3 rounded">
                <p className="text-xs font-medium mb-1">You</p>
                <p className="text-sm">How can I optimize this fibonacci function?</p>
              </div>
              <div className="bg-primary/10 p-3 rounded">
                <p className="text-xs font-medium mb-1 flex items-center gap-1">
                  <Brain className="h-3 w-3" /> AI Assistant
                </p>
                <p className="text-sm">There are several ways to optimize the fibonacci function:</p>
                <ol className="text-sm mt-2 ml-4 space-y-1">
                  <li>1. Use memoization to cache results</li>
                  <li>2. Convert to iterative approach</li>
                  <li>3. Use matrix multiplication method</li>
                  <li>4. Implement using Binet's formula for O(1) time</li>
                </ol>
              </div>
            </div>
          </ScrollArea>
          
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Ask AI about your code..."
              className="flex-1 px-3 py-2 text-sm border rounded"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.currentTarget.value) {
                  toast.success('Message sent to AI');
                  e.currentTarget.value = '';
                }
              }}
            />
            <Button size="sm">Send</Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}