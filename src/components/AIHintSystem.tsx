"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { Progress } from './ui/progress';
import { 
  Lightbulb, 
  Brain, 
  Sparkles,
  ChevronRight,
  ChevronDown,
  Code2,
  BookOpen,
  Target,
  Zap,
  AlertCircle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Copy,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Wand2,
  Eye,
  EyeOff,
  HelpCircle,
  TrendingUp,
  FileText,
  GitBranch,
  Bug,
  Cpu,
  Timer,
  Award
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { cn } from '@/lib/utils';

interface Hint {
  id: string;
  type: 'optimization' | 'bug' | 'suggestion' | 'explanation' | 'pattern' | 'algorithm';
  title: string;
  description: string;
  code?: string;
  complexity?: 'easy' | 'medium' | 'hard';
  relevance: number;
  category: string;
  examples?: string[];
  relatedConcepts?: string[];
  timeComplexity?: string;
  spaceComplexity?: string;
}

interface AIHintSystemProps {
  code: string;
  language: string;
  problemTitle?: string;
  onApplyHint?: (hint: Hint) => void;
  className?: string;
}

export default function AIHintSystem({
  code,
  language,
  problemTitle,
  onApplyHint,
  className
}: AIHintSystemProps) {
  const [hints, setHints] = useState<Hint[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedHint, setSelectedHint] = useState<Hint | null>(null);
  const [showHints, setShowHints] = useState(true);
  const [hintLevel, setHintLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const [activeTab, setActiveTab] = useState('hints');
  const [expandedHints, setExpandedHints] = useState<Set<string>>(new Set());
  const [usedHints, setUsedHints] = useState<Set<string>>(new Set());
  const [aiThinking, setAiThinking] = useState(false);
  const analysisTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Generate hints based on code analysis
  const generateHints = useCallback(async () => {
    setIsAnalyzing(true);
    setAiThinking(true);

    // Clear previous timeout
    if (analysisTimeoutRef.current) {
      clearTimeout(analysisTimeoutRef.current);
    }

    // Simulate AI analysis with realistic delay
    analysisTimeoutRef.current = setTimeout(() => {
      const generatedHints: Hint[] = [];

      // Analyze code for patterns and issues
      if (code.includes('fibonacci') || code.includes('fib')) {
        generatedHints.push({
          id: 'hint-1',
          type: 'optimization',
          title: '💡 Optimize with Memoization',
          description: 'Your recursive Fibonacci implementation has exponential time complexity. Consider using memoization to cache results.',
          code: `// Memoization approach
const memo = {};
function fibonacci(n) {
  if (n <= 1) return n;
  if (memo[n]) return memo[n];
  memo[n] = fibonacci(n - 1) + fibonacci(n - 2);
  return memo[n];
}`,
          complexity: 'easy',
          relevance: 0.95,
          category: 'Dynamic Programming',
          timeComplexity: 'O(n) with memoization vs O(2^n) without',
          spaceComplexity: 'O(n)',
          relatedConcepts: ['Dynamic Programming', 'Cache', 'Recursion']
        });

        generatedHints.push({
          id: 'hint-2',
          type: 'algorithm',
          title: '🚀 Iterative Solution',
          description: 'Convert to an iterative approach for better space efficiency and performance.',
          code: `// Iterative approach - O(n) time, O(1) space
function fibonacci(n) {
  if (n <= 1) return n;
  let prev = 0, curr = 1;
  for (let i = 2; i <= n; i++) {
    [prev, curr] = [curr, prev + curr];
  }
  return curr;
}`,
          complexity: 'medium',
          relevance: 0.90,
          category: 'Algorithm Optimization',
          timeComplexity: 'O(n)',
          spaceComplexity: 'O(1)'
        });
      }

      // Check for common patterns
      if (code.includes('for') || code.includes('while')) {
        generatedHints.push({
          id: 'hint-3',
          type: 'pattern',
          title: '🔄 Loop Optimization',
          description: 'Consider loop optimizations like early termination, loop unrolling, or using built-in array methods.',
          complexity: 'medium',
          relevance: 0.75,
          category: 'Performance',
          examples: [
            'Use break/continue for early termination',
            'Consider Array.reduce() for accumulation',
            'Use Array.map() for transformations'
          ]
        });
      }

      // Check for potential bugs
      if (code.includes('==') && !code.includes('===')) {
        generatedHints.push({
          id: 'hint-4',
          type: 'bug',
          title: '⚠️ Type Coercion Warning',
          description: 'Using == instead of === can lead to unexpected type coercion. Consider using strict equality.',
          code: `// Use strict equality
if (value === undefined) { ... }
// Instead of
if (value == undefined) { ... }`,
          complexity: 'easy',
          relevance: 0.85,
          category: 'Best Practices'
        });
      }

      // Add problem-solving strategies
      generatedHints.push({
        id: 'hint-5',
        type: 'suggestion',
        title: '📝 Problem-Solving Approach',
        description: 'Break down the problem into smaller steps:',
        complexity: 'easy',
        relevance: 0.70,
        category: 'Strategy',
        examples: [
          '1. Understand the input/output format',
          '2. Identify edge cases',
          '3. Start with a brute force solution',
          '4. Optimize gradually',
          '5. Test with sample inputs'
        ]
      });

      // Add explanation hints
      generatedHints.push({
        id: 'hint-6',
        type: 'explanation',
        title: '📚 Concept Explanation',
        description: 'Understanding the core concepts can help you solve this problem more effectively.',
        complexity: 'easy',
        relevance: 0.65,
        category: 'Learning',
        relatedConcepts: ['Recursion', 'Dynamic Programming', 'Time Complexity', 'Space Complexity']
      });

      setHints(generatedHints);
      setIsAnalyzing(false);
      setAiThinking(false);
    }, 1500);
  }, [code]);

  // Auto-analyze code when it changes
  useEffect(() => {
    if (code && code.length > 10) {
      generateHints();
    }
    return () => {
      if (analysisTimeoutRef.current) {
        clearTimeout(analysisTimeoutRef.current);
      }
    };
  }, [code, generateHints]);

  const handleHintClick = (hint: Hint) => {
    setSelectedHint(hint);
    setUsedHints(prev => new Set(prev).add(hint.id));
    
    // Track hint usage
    toast.success(`Viewing hint: ${hint.title}`);
  };

  const handleApplyHint = (hint: Hint) => {
    if (onApplyHint) {
      onApplyHint(hint);
    }
    toast.success('Hint applied to editor!');
  };

  const toggleHintExpanded = (hintId: string) => {
    setExpandedHints(prev => {
      const next = new Set(prev);
      if (next.has(hintId)) {
        next.delete(hintId);
      } else {
        next.add(hintId);
      }
      return next;
    });
  };

  const getHintIcon = (type: Hint['type']) => {
    switch (type) {
      case 'optimization': return <Zap className="h-4 w-4 text-yellow-500" />;
      case 'bug': return <Bug className="h-4 w-4 text-red-500" />;
      case 'suggestion': return <Lightbulb className="h-4 w-4 text-blue-500" />;
      case 'explanation': return <BookOpen className="h-4 w-4 text-purple-500" />;
      case 'pattern': return <GitBranch className="h-4 w-4 text-green-500" />;
      case 'algorithm': return <Cpu className="h-4 w-4 text-orange-500" />;
      default: return <HelpCircle className="h-4 w-4" />;
    }
  };

  const getComplexityBadge = (complexity?: Hint['complexity']) => {
    switch (complexity) {
      case 'easy': return <Badge className="bg-green-500/10 text-green-500">Easy</Badge>;
      case 'medium': return <Badge className="bg-yellow-500/10 text-yellow-500">Medium</Badge>;
      case 'hard': return <Badge className="bg-red-500/10 text-red-500">Hard</Badge>;
      default: return null;
    }
  };

  const filteredHints = hints.filter(hint => {
    if (hintLevel === 'beginner') return hint.complexity === 'easy';
    if (hintLevel === 'advanced') return hint.complexity === 'hard' || hint.complexity === 'medium';
    return true;
  });

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Header */}
      <div className="flex-shrink-0 border-b px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            <span className="font-semibold">AI Hints</span>
            {aiThinking && (
              <Badge variant="secondary" className="animate-pulse">
                <Sparkles className="mr-1 h-3 w-3" />
                Analyzing
              </Badge>
            )}
            {usedHints.size > 0 && (
              <Badge variant="outline">
                {usedHints.size} hints used
              </Badge>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowHints(!showHints)}
            >
              {showHints ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={generateHints}
              disabled={isAnalyzing}
            >
              <RefreshCw className={cn("h-4 w-4", isAnalyzing && "animate-spin")} />
            </Button>
          </div>
        </div>

        {/* Hint Level Selector */}
        <div className="flex items-center gap-2 mt-2">
          <span className="text-xs text-muted-foreground">Level:</span>
          <div className="flex gap-1">
            {(['beginner', 'intermediate', 'advanced'] as const).map((level) => (
              <Button
                key={level}
                size="sm"
                variant={hintLevel === level ? 'default' : 'ghost'}
                className="h-7 px-2 text-xs capitalize"
                onClick={() => setHintLevel(level)}
              >
                {level}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      {showHints && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <TabsList className="mx-4 mt-2">
            <TabsTrigger value="hints" className="flex-1">
              <Lightbulb className="mr-1 h-3 w-3" />
              Hints ({filteredHints.length})
            </TabsTrigger>
            <TabsTrigger value="approach" className="flex-1">
              <Target className="mr-1 h-3 w-3" />
              Approach
            </TabsTrigger>
            <TabsTrigger value="learn" className="flex-1">
              <BookOpen className="mr-1 h-3 w-3" />
              Learn
            </TabsTrigger>
          </TabsList>

          <TabsContent value="hints" className="flex-1 px-4 pb-4">
            <ScrollArea className="h-full">
              {isAnalyzing ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <Brain className="h-8 w-8 animate-pulse text-primary mb-3" />
                  <p className="text-sm text-muted-foreground">Analyzing your code...</p>
                  <Progress className="w-32 mt-2" value={66} />
                </div>
              ) : filteredHints.length > 0 ? (
                <div className="space-y-3">
                  {filteredHints.map((hint) => (
                    <Card
                      key={hint.id}
                      className={cn(
                        "cursor-pointer transition-all",
                        usedHints.has(hint.id) && "opacity-75",
                        selectedHint?.id === hint.id && "ring-2 ring-primary"
                      )}
                      onClick={() => handleHintClick(hint)}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            {getHintIcon(hint.type)}
                            <CardTitle className="text-sm">{hint.title}</CardTitle>
                          </div>
                          <div className="flex items-center gap-2">
                            {getComplexityBadge(hint.complexity)}
                            <Badge variant="outline" className="text-xs">
                              {Math.round(hint.relevance * 100)}%
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="pt-0">
                        <p className="text-xs text-muted-foreground mb-2">
                          {hint.description}
                        </p>

                        <Collapsible open={expandedHints.has(hint.id)}>
                          <CollapsibleTrigger
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleHintExpanded(hint.id);
                            }}
                            className="flex items-center gap-1 text-xs text-primary hover:underline"
                          >
                            {expandedHints.has(hint.id) ? (
                              <>
                                <ChevronDown className="h-3 w-3" />
                                Hide details
                              </>
                            ) : (
                              <>
                                <ChevronRight className="h-3 w-3" />
                                Show details
                              </>
                            )}
                          </CollapsibleTrigger>
                          
                          <CollapsibleContent className="mt-3 space-y-3">
                            {hint.code && (
                              <div className="relative">
                                <pre className="text-xs bg-muted p-3 rounded overflow-x-auto">
                                  <code>{hint.code}</code>
                                </pre>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="absolute top-1 right-1 h-6 w-6 p-0"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigator.clipboard.writeText(hint.code!);
                                    toast.success('Code copied!');
                                  }}
                                >
                                  <Copy className="h-3 w-3" />
                                </Button>
                              </div>
                            )}

                            {(hint.timeComplexity || hint.spaceComplexity) && (
                              <div className="flex gap-4 text-xs">
                                {hint.timeComplexity && (
                                  <div className="flex items-center gap-1">
                                    <Timer className="h-3 w-3" />
                                    <span className="text-muted-foreground">Time:</span>
                                    <span className="font-mono">{hint.timeComplexity}</span>
                                  </div>
                                )}
                                {hint.spaceComplexity && (
                                  <div className="flex items-center gap-1">
                                    <Cpu className="h-3 w-3" />
                                    <span className="text-muted-foreground">Space:</span>
                                    <span className="font-mono">{hint.spaceComplexity}</span>
                                  </div>
                                )}
                              </div>
                            )}

                            {hint.examples && hint.examples.length > 0 && (
                              <div>
                                <p className="text-xs font-medium mb-1">Examples:</p>
                                <ul className="text-xs text-muted-foreground space-y-1">
                                  {hint.examples.map((example, idx) => (
                                    <li key={idx} className="flex items-start gap-1">
                                      <ChevronRight className="h-3 w-3 mt-0.5" />
                                      {example}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {hint.relatedConcepts && hint.relatedConcepts.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {hint.relatedConcepts.map((concept) => (
                                  <Badge key={concept} variant="secondary" className="text-xs">
                                    {concept}
                                  </Badge>
                                ))}
                              </div>
                            )}

                            <div className="flex gap-2 pt-2">
                              <Button
                                size="sm"
                                variant="default"
                                className="flex-1"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleApplyHint(hint);
                                }}
                              >
                                <Wand2 className="mr-1 h-3 w-3" />
                                Apply Hint
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="gap-1"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toast.success('Feedback recorded');
                                }}
                              >
                                <ThumbsUp className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="gap-1"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toast.success('Feedback recorded');
                                }}
                              >
                                <ThumbsDown className="h-3 w-3" />
                              </Button>
                            </div>
                          </CollapsibleContent>
                        </Collapsible>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                  <Lightbulb className="h-12 w-12 mb-3 opacity-20" />
                  <p className="text-sm">No hints available yet</p>
                  <p className="text-xs mt-1">Start coding to get AI-powered hints</p>
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="approach" className="flex-1 px-4 pb-4">
            <ScrollArea className="h-full">
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Target className="h-4 w-4" />
                      Problem-Solving Strategy
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-2">
                      {[
                        { step: 1, title: 'Understand', desc: 'Read the problem carefully, identify inputs/outputs' },
                        { step: 2, title: 'Plan', desc: 'Break down the problem, identify patterns' },
                        { step: 3, title: 'Code', desc: 'Start with a simple solution, then optimize' },
                        { step: 4, title: 'Test', desc: 'Check edge cases and validate your solution' },
                        { step: 5, title: 'Optimize', desc: 'Improve time/space complexity if needed' }
                      ].map((item) => (
                        <div key={item.step} className="flex gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-xs font-bold">{item.step}</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{item.title}</p>
                            <p className="text-xs text-muted-foreground">{item.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      Optimization Tips
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-xs">
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500 mt-0.5" />
                        <span>Use appropriate data structures (arrays, maps, sets)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500 mt-0.5" />
                        <span>Avoid nested loops when possible</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500 mt-0.5" />
                        <span>Consider space-time trade-offs</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500 mt-0.5" />
                        <span>Use memoization for overlapping subproblems</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="learn" className="flex-1 px-4 pb-4">
            <ScrollArea className="h-full">
              <div className="space-y-4">
                <Alert>
                  <BookOpen className="h-4 w-4" />
                  <AlertDescription>
                    Understanding core concepts helps you solve problems more efficiently.
                  </AlertDescription>
                </Alert>

                <div className="space-y-3">
                  {[
                    { 
                      title: 'Time Complexity',
                      icon: <Timer className="h-4 w-4" />,
                      desc: 'Measure how runtime scales with input size',
                      examples: ['O(1) - Constant', 'O(n) - Linear', 'O(n²) - Quadratic']
                    },
                    {
                      title: 'Space Complexity',
                      icon: <Cpu className="h-4 w-4" />,
                      desc: 'Measure memory usage as input grows',
                      examples: ['In-place algorithms', 'Auxiliary space', 'Stack space']
                    },
                    {
                      title: 'Common Patterns',
                      icon: <GitBranch className="h-4 w-4" />,
                      desc: 'Recognize and apply common solution patterns',
                      examples: ['Two pointers', 'Sliding window', 'Divide & conquer']
                    },
                    {
                      title: 'Data Structures',
                      icon: <FileText className="h-4 w-4" />,
                      desc: 'Choose the right tool for the job',
                      examples: ['Arrays', 'Hash Maps', 'Trees', 'Graphs']
                    }
                  ].map((topic) => (
                    <Card key={topic.title}>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                          {topic.icon}
                          {topic.title}
                        </CardTitle>
                        <CardDescription className="text-xs">
                          {topic.desc}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-1">
                          {topic.examples.map((ex) => (
                            <Badge key={ex} variant="secondary" className="text-xs">
                              {ex}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      )}

      {/* Achievement Banner */}
      {usedHints.size >= 3 && (
        <div className="flex-shrink-0 border-t px-4 py-2">
          <div className="flex items-center gap-2 text-xs">
            <Award className="h-4 w-4 text-yellow-500" />
            <span className="font-medium">Learning Progress:</span>
            <Progress className="flex-1" value={(usedHints.size / hints.length) * 100} />
            <span className="text-muted-foreground">
              {usedHints.size}/{hints.length}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}