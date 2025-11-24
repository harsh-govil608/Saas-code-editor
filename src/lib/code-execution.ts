// Code execution service configuration
// This module handles code execution in a secure sandboxed environment

export interface ExecutionConfig {
  language: string;
  code: string;
  input?: string;
  timeout?: number; // in milliseconds
  memoryLimit?: number; // in MB
}

export interface ExecutionResult {
  output: string;
  error?: string;
  exitCode: number;
  executionTime: number; // in milliseconds
  memoryUsed: string;
  status: 'success' | 'error' | 'timeout' | 'memory_exceeded';
}

// Language runtime configurations
export const LANGUAGE_RUNTIMES = {
  javascript: {
    image: 'node:18-alpine',
    command: 'node',
    fileExtension: '.js',
    timeout: 5000,
    memoryLimit: 128,
  },
  typescript: {
    image: 'node:18-alpine',
    command: 'npx ts-node',
    fileExtension: '.ts',
    timeout: 5000,
    memoryLimit: 128,
  },
  python: {
    image: 'python:3.11-alpine',
    command: 'python',
    fileExtension: '.py',
    timeout: 5000,
    memoryLimit: 128,
  },
  java: {
    image: 'openjdk:17-alpine',
    command: 'java',
    fileExtension: '.java',
    compileCommand: 'javac',
    timeout: 10000,
    memoryLimit: 256,
  },
  cpp: {
    image: 'gcc:latest',
    command: './a.out',
    fileExtension: '.cpp',
    compileCommand: 'g++ -o a.out',
    timeout: 5000,
    memoryLimit: 128,
  },
  c: {
    image: 'gcc:latest',
    command: './a.out',
    fileExtension: '.c',
    compileCommand: 'gcc -o a.out',
    timeout: 5000,
    memoryLimit: 128,
  },
  go: {
    image: 'golang:1.21-alpine',
    command: 'go run',
    fileExtension: '.go',
    timeout: 5000,
    memoryLimit: 128,
  },
  rust: {
    image: 'rust:alpine',
    command: './main',
    fileExtension: '.rs',
    compileCommand: 'rustc -o main',
    timeout: 10000,
    memoryLimit: 256,
  },
  ruby: {
    image: 'ruby:3.2-alpine',
    command: 'ruby',
    fileExtension: '.rb',
    timeout: 5000,
    memoryLimit: 128,
  },
  php: {
    image: 'php:8.2-cli-alpine',
    command: 'php',
    fileExtension: '.php',
    timeout: 5000,
    memoryLimit: 128,
  },
};

// Mock execution for development
// In production, this would connect to a secure code execution service
export async function executeCode(config: ExecutionConfig): Promise<ExecutionResult> {
  const startTime = Date.now();
  
  // Simulate execution delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Mock different execution scenarios based on language
  const mockOutputs: Record<string, string> = {
    javascript: `Hello from JavaScript!
Input received: ${config.input || 'none'}
Execution successful`,
    python: `Hello from Python!
Input received: ${config.input || 'none'}
Execution successful`,
    java: `Hello from Java!
Input received: ${config.input || 'none'}
Execution successful`,
    cpp: `Hello from C++!
Input received: ${config.input || 'none'}
Execution successful`,
    go: `Hello from Go!
Input received: ${config.input || 'none'}
Execution successful`,
    rust: `Hello from Rust!
Input received: ${config.input || 'none'}
Execution successful`,
  };

  // Simulate different scenarios
  const random = Math.random();
  
  if (random < 0.1) {
    // Simulate timeout
    return {
      output: '',
      error: 'Execution timed out after 5000ms',
      exitCode: 124,
      executionTime: 5000,
      memoryUsed: '0 MB',
      status: 'timeout',
    };
  }
  
  if (random < 0.15) {
    // Simulate error
    return {
      output: '',
      error: `Runtime error: ${config.language === 'python' ? 'IndentationError' : 'ReferenceError'}: Undefined variable`,
      exitCode: 1,
      executionTime: Date.now() - startTime,
      memoryUsed: '12.5 MB',
      status: 'error',
    };
  }
  
  // Successful execution
  return {
    output: mockOutputs[config.language] || 'Code executed successfully',
    exitCode: 0,
    executionTime: Date.now() - startTime,
    memoryUsed: `${(Math.random() * 50 + 10).toFixed(1)} MB`,
    status: 'success',
  };
}

// API endpoint configuration for production
export const CODE_EXECUTION_API = {
  endpoint: process.env.NEXT_PUBLIC_CODE_EXECUTION_API || '/api/execute',
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': process.env.NEXT_PUBLIC_CODE_EXECUTION_API_KEY || '',
  },
};

// Execute code via API (for production)
export async function executeCodeViaAPI(config: ExecutionConfig): Promise<ExecutionResult> {
  try {
    const response = await fetch(CODE_EXECUTION_API.endpoint, {
      method: 'POST',
      headers: CODE_EXECUTION_API.headers,
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      throw new Error(`Execution failed: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    return {
      output: '',
      error: `Failed to execute code: ${error}`,
      exitCode: 1,
      executionTime: 0,
      memoryUsed: '0 MB',
      status: 'error',
    };
  }
}

// Code validation before execution
export function validateCode(code: string, language: string): { valid: boolean; error?: string } {
  if (!code || code.trim().length === 0) {
    return { valid: false, error: 'Code cannot be empty' };
  }

  // Check for potentially dangerous patterns
  const dangerousPatterns = [
    /process\.exit/gi,
    /require\(['"]child_process['"]\)/gi,
    /exec\(/gi,
    /spawn\(/gi,
    /__import__\(['"]os['"]\)/gi,
    /import\s+os/gi,
    /System\.exit/gi,
  ];

  for (const pattern of dangerousPatterns) {
    if (pattern.test(code)) {
      return { 
        valid: false, 
        error: 'Code contains potentially dangerous operations that are not allowed' 
      };
    }
  }

  // Language-specific validation
  switch (language) {
    case 'python':
      if (code.includes('import sys') && code.includes('sys.exit')) {
        return { valid: false, error: 'System exit calls are not allowed' };
      }
      break;
    case 'javascript':
    case 'typescript':
      if (code.includes('process.') || code.includes('require(')) {
        return { valid: false, error: 'Node.js system calls are restricted' };
      }
      break;
  }

  return { valid: true };
}

// Format execution output for display
export function formatExecutionOutput(result: ExecutionResult): string {
  const lines: string[] = [];
  
  if (result.status === 'success') {
    lines.push('=== Execution Successful ===');
    lines.push(`Time: ${result.executionTime}ms`);
    lines.push(`Memory: ${result.memoryUsed}`);
    lines.push('');
    lines.push('=== Output ===');
    lines.push(result.output);
  } else if (result.status === 'error') {
    lines.push('=== Execution Failed ===');
    lines.push(`Exit Code: ${result.exitCode}`);
    lines.push('');
    lines.push('=== Error ===');
    lines.push(result.error || 'Unknown error occurred');
    if (result.output) {
      lines.push('');
      lines.push('=== Output ===');
      lines.push(result.output);
    }
  } else if (result.status === 'timeout') {
    lines.push('=== Execution Timeout ===');
    lines.push('The code took too long to execute and was terminated.');
    lines.push('Please optimize your code or check for infinite loops.');
  } else if (result.status === 'memory_exceeded') {
    lines.push('=== Memory Limit Exceeded ===');
    lines.push('The code used too much memory and was terminated.');
    lines.push('Please optimize your memory usage.');
  }
  
  return lines.join('\n');
}