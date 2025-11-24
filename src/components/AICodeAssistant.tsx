"use client";

import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ScrollArea } from "./ui/scroll-area";
import { 
  Sparkles, 
  Code, 
  Bug, 
  Lightbulb, 
  CheckCircle2,
  AlertCircle,
  Loader2,
  Copy,
  RefreshCw,
  Zap,
  Brain,
  Shield,
  TrendingUp,
  FileCode,
  Terminal
} from "lucide-react";
import { toast } from "react-hot-toast";

interface CodeSuggestion {
  id: string;
  type: 'optimization' | 'bug' | 'improvement' | 'security' | 'performance';
  title: string;
  description: string;
  code?: string;
  severity?: 'low' | 'medium' | 'high';
  impact?: string;
}

interface AICodeAssistantProps {
  code: string;
  language: string;
  onApplySuggestion?: (suggestion: CodeSuggestion) => void;
}

export default function AICodeAssistant({ code, language, onApplySuggestion }: AICodeAssistantProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [suggestions, setSuggestions] = useState<CodeSuggestion[]>([]);
  const [selectedSuggestion, setSelectedSuggestion] = useState<CodeSuggestion | null>(null);
  const [prompt, setPrompt] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [metrics, setMetrics] = useState({
    complexity: 0,
    maintainability: 0,
    performance: 0,
    security: 0
  });

  // Simulate AI analysis
  const analyzeCode = async () => {
    setIsAnalyzing(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Generate mock suggestions based on code
    const mockSuggestions: CodeSuggestion[] = [
      {
        id: '1',
        type: 'optimization',
        title: 'Optimize loop performance',
        description: 'Consider using Array.reduce() instead of forEach for better performance',
        code: `// Optimized version
const result = data.reduce((acc, item) => {
  return acc + item.value;
}, 0);`,
        severity: 'medium',
        impact: '~15% performance improvement'
      },
      {
        id: '2',
        type: 'security',
        title: 'Potential XSS vulnerability',
        description: 'Sanitize user input before rendering to prevent XSS attacks',
        code: `import DOMPurify from 'dompurify';
const sanitized = DOMPurify.sanitize(userInput);`,
        severity: 'high',
        impact: 'Critical security fix'
      },
      {
        id: '3',
        type: 'improvement',
        title: 'Add error handling',
        description: 'Wrap async operations in try-catch blocks',
        code: `try {
  const data = await fetchData();
  // Process data
} catch (error) {
  console.error('Failed to fetch data:', error);
  // Handle error appropriately
}`,
        severity: 'medium',
        impact: 'Improved reliability'
      },
      {
        id: '4',
        type: 'performance',
        title: 'Implement memoization',
        description: 'Cache expensive computations to avoid recalculation',
        code: `const memoizedValue = useMemo(() => {
  return expensiveComputation(data);
}, [data]);`,
        severity: 'low',
        impact: 'Reduced re-renders'
      }
    ];

    setSuggestions(mockSuggestions);
    
    // Generate mock metrics
    setMetrics({
      complexity: Math.floor(Math.random() * 30) + 70,
      maintainability: Math.floor(Math.random() * 20) + 75,
      performance: Math.floor(Math.random() * 25) + 65,
      security: Math.floor(Math.random() * 15) + 80
    });

    setIsAnalyzing(false);
    toast.success("Code analysis complete!");
  };

  // Simulate AI chat response
  const handleAIPrompt = async () => {
    if (!prompt.trim()) return;
    
    setAiResponse("Generating response...");
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock AI response based on prompt
    const responses = {
      explain: `This code implements a ${language} function that processes data efficiently. 
Key aspects:
• Uses modern syntax and best practices
• Implements error handling for robustness
• Follows clean code principles
• Optimized for performance`,
      
      improve: `Here are suggestions to improve your code:
1. Add type definitions for better type safety
2. Implement proper error boundaries
3. Use const instead of let where possible
4. Add comprehensive comments
5. Consider splitting into smaller functions`,
      
      default: `Based on your code analysis:
• The code structure is well-organized
• Consider adding unit tests for better coverage
• Documentation could be improved
• Performance optimizations are possible`
    };
    
    const responseKey = prompt.toLowerCase().includes('explain') ? 'explain' 
                      : prompt.toLowerCase().includes('improve') ? 'improve' 
                      : 'default';
    
    setAiResponse(responses[responseKey]);
  };

  const getTypeIcon = (type: string) => {
    switch(type) {
      case 'optimization': return <Zap className="h-4 w-4" />;
      case 'bug': return <Bug className="h-4 w-4" />;
      case 'improvement': return <Lightbulb className="h-4 w-4" />;
      case 'security': return <Shield className="h-4 w-4" />;
      case 'performance': return <TrendingUp className="h-4 w-4" />;
      default: return <Code className="h-4 w-4" />;
    }
  };

  const getSeverityColor = (severity?: string) => {
    switch(severity) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'default';
    }
  };

  const getMetricColor = (value: number) => {
    if (value >= 80) return 'text-green-500';
    if (value >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <div className="flex flex-col h-full">
      <Card className="flex-1 flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Code Assistant
          </CardTitle>
          <CardDescription>
            Get intelligent suggestions and improvements for your code
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          <Tabs defaultValue="analysis" className="flex-1 flex flex-col">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="analysis">Analysis</TabsTrigger>
              <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
              <TabsTrigger value="chat">AI Chat</TabsTrigger>
            </TabsList>

            {/* Code Analysis Tab */}
            <TabsContent value="analysis" className="flex-1 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-medium">Code Metrics</h3>
                <Button 
                  size="sm" 
                  onClick={analyzeCode}
                  disabled={isAnalyzing}
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Analyze Code
                    </>
                  )}
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Complexity</span>
                    <span className={`text-sm font-bold ${getMetricColor(metrics.complexity)}`}>
                      {metrics.complexity}%
                    </span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        metrics.complexity >= 80 ? 'bg-green-500' : 
                        metrics.complexity >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${metrics.complexity}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Maintainability</span>
                    <span className={`text-sm font-bold ${getMetricColor(metrics.maintainability)}`}>
                      {metrics.maintainability}%
                    </span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        metrics.maintainability >= 80 ? 'bg-green-500' : 
                        metrics.maintainability >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${metrics.maintainability}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Performance</span>
                    <span className={`text-sm font-bold ${getMetricColor(metrics.performance)}`}>
                      {metrics.performance}%
                    </span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        metrics.performance >= 80 ? 'bg-green-500' : 
                        metrics.performance >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${metrics.performance}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Security</span>
                    <span className={`text-sm font-bold ${getMetricColor(metrics.security)}`}>
                      {metrics.security}%
                    </span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        metrics.security >= 80 ? 'bg-green-500' : 
                        metrics.security >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${metrics.security}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2 mt-4">
                <h4 className="text-sm font-medium">Quick Stats</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-2 text-sm">
                    <FileCode className="h-4 w-4 text-muted-foreground" />
                    <span>Language: {language}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Terminal className="h-4 w-4 text-muted-foreground" />
                    <span>Lines: {code.split('\n').length}</span>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Suggestions Tab */}
            <TabsContent value="suggestions" className="flex-1">
              <ScrollArea className="h-[400px]">
                {suggestions.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Click "Analyze Code" to get AI suggestions</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {suggestions.map((suggestion) => (
                      <Card 
                        key={suggestion.id}
                        className="cursor-pointer hover:bg-accent transition-colors"
                        onClick={() => setSelectedSuggestion(suggestion)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="mt-1">{getTypeIcon(suggestion.type)}</div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium text-sm">{suggestion.title}</h4>
                                {suggestion.severity && (
                                  <Badge variant={getSeverityColor(suggestion.severity) as any} className="text-xs">
                                    {suggestion.severity}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mb-2">
                                {suggestion.description}
                              </p>
                              {suggestion.impact && (
                                <div className="flex items-center gap-1 text-xs text-green-600">
                                  <CheckCircle2 className="h-3 w-3" />
                                  {suggestion.impact}
                                </div>
                              )}
                              {suggestion.code && (
                                <div className="mt-2">
                                  <pre className="bg-muted p-2 rounded text-xs overflow-x-auto">
                                    <code>{suggestion.code}</code>
                                  </pre>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="mt-2"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onApplySuggestion?.(suggestion);
                                      toast.success("Suggestion applied!");
                                    }}
                                  >
                                    <Copy className="mr-2 h-3 w-3" />
                                    Apply Suggestion
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </TabsContent>

            {/* AI Chat Tab */}
            <TabsContent value="chat" className="flex-1 flex flex-col">
              <div className="flex-1 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Ask AI Assistant</label>
                  <Textarea
                    placeholder="Ask about your code... (e.g., 'Explain this function', 'How can I improve performance?')"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="min-h-[80px]"
                  />
                  <Button 
                    onClick={handleAIPrompt}
                    disabled={!prompt.trim()}
                    className="w-full"
                  >
                    <Sparkles className="mr-2 h-4 w-4" />
                    Ask AI
                  </Button>
                </div>

                {aiResponse && (
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <Brain className="h-5 w-5 text-primary mt-1" />
                        <div className="flex-1">
                          <h4 className="font-medium text-sm mb-2">AI Response</h4>
                          <div className="text-sm text-muted-foreground whitespace-pre-line">
                            {aiResponse}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setPrompt("Explain this code")}
                  >
                    Explain Code
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setPrompt("How can I improve this?")}
                  >
                    Improve Code
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setPrompt("Find potential bugs")}
                  >
                    Find Bugs
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setPrompt("Optimize performance")}
                  >
                    Optimize
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}