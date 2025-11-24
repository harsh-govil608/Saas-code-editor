"use client";

import { useState, useEffect } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { CopyIcon, CheckIcon, PlayIcon } from "lucide-react";

interface CodeSnippet {
  language: string;
  code: string;
  title: string;
  description?: string;
}

const snippets: CodeSnippet[] = [
  {
    language: "javascript",
    title: "Async Magic ✨",
    description: "Beautiful async/await pattern",
    code: `const fetchData = async () => {
  try {
    const response = await fetch('/api/data');
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Magic failed:', error);
  }
};`,
  },
  {
    language: "python",
    title: "List Comprehension 🐍",
    description: "Pythonic way to transform lists",
    code: `# Generate squares of even numbers
squares = [x**2 for x in range(10) if x % 2 == 0]
print(f"Magic squares: {squares}")`,
  },
  {
    language: "typescript",
    title: "Type Safety 🛡️",
    description: "Advanced TypeScript patterns",
    code: `interface User<T = unknown> {
  id: string;
  name: string;
  metadata?: T;
}

const createUser = <T,>(data: User<T>): User<T> => {
  return { ...data, id: crypto.randomUUID() };
};`,
  },
];

export default function AnimatedCodeSnippet() {
  const [currentSnippet, setCurrentSnippet] = useState(0);
  const [copied, setCopied] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [displayedCode, setDisplayedCode] = useState("");
  const [charIndex, setCharIndex] = useState(0);

  const snippet = snippets[currentSnippet];

  useEffect(() => {
    setIsAnimating(true);
    setDisplayedCode("");
    setCharIndex(0);
  }, [currentSnippet]);

  useEffect(() => {
    if (!isAnimating || charIndex >= snippet.code.length) {
      if (charIndex >= snippet.code.length) {
        setIsAnimating(false);
      }
      return;
    }

    const timeout = setTimeout(() => {
      setDisplayedCode(snippet.code.slice(0, charIndex + 1));
      setCharIndex(charIndex + 1);
    }, 10);

    return () => clearTimeout(timeout);
  }, [charIndex, isAnimating, snippet.code]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(snippet.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const nextSnippet = () => {
    setCurrentSnippet((prev) => (prev + 1) % snippets.length);
  };

  const getHighlightedCode = (code: string, language: string) => {
    // Simple syntax highlighting
    const keywords = {
      javascript: ["const", "async", "await", "try", "catch", "return", "fetch", "console", "error"],
      python: ["for", "in", "if", "print", "range"],
      typescript: ["interface", "const", "return", "string", "unknown"],
    };

    const keywordRegex = new RegExp(`\\b(${keywords[language as keyof typeof keywords]?.join("|") || ""})\\b`, "g");
    
    return code.split("\n").map((line, lineIndex) => {
      const parts = line.split(keywordRegex);
      return (
        <div key={lineIndex} className="leading-relaxed">
          {parts.map((part, partIndex) => {
            const isKeyword = keywords[language as keyof typeof keywords]?.includes(part);
            const isString = /'[^']*'|"[^"]*"|`[^`]*`/.test(part);
            const isComment = part.startsWith("//") || part.startsWith("#");
            
            return (
              <span
                key={partIndex}
                className={`${
                  isKeyword
                    ? "text-purple-500 font-semibold"
                    : isString
                    ? "text-emerald-500"
                    : isComment
                    ? "text-gray-500 italic"
                    : ""
                }`}
              >
                {part}
              </span>
            );
          })}
        </div>
      );
    });
  };

  return (
    <Card className="relative overflow-hidden bg-gradient-to-br from-slate-950 to-slate-900 border-slate-800">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-blue-600 to-emerald-600 animate-gradient" />
      </div>

      <div className="relative z-10 p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              {snippet.title}
              <span className="px-2 py-1 text-xs bg-purple-500/20 text-purple-400 rounded-full">
                {snippet.language}
              </span>
            </h3>
            {snippet.description && (
              <p className="text-sm text-gray-400 mt-1">{snippet.description}</p>
            )}
          </div>
          
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleCopy}
              className="text-gray-400 hover:text-white"
            >
              {copied ? (
                <CheckIcon className="h-4 w-4 text-green-500" />
              ) : (
                <CopyIcon className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={nextSnippet}
              className="text-gray-400 hover:text-white"
            >
              <PlayIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Code Display */}
        <div className="relative">
          <div className="absolute -left-4 top-0 bottom-0 w-1 bg-gradient-to-b from-purple-500 via-blue-500 to-emerald-500" />
          <pre className="font-mono text-sm text-gray-300 overflow-x-auto">
            <code>{getHighlightedCode(displayedCode, snippet.language)}</code>
            {isAnimating && <span className="animate-blink text-purple-500">|</span>}
          </pre>
        </div>

        {/* Progress Indicator */}
        <div className="flex gap-1 mt-4 justify-center">
          {snippets.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSnippet(index)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index === currentSnippet
                  ? "w-8 bg-gradient-to-r from-purple-500 to-blue-500"
                  : "bg-gray-600 hover:bg-gray-500"
              }`}
            />
          ))}
        </div>
      </div>
    </Card>
  );
}