import * as monaco from 'monaco-editor';

export interface LanguageConfig {
  id: string;
  aliases: string[];
  extensions: string[];
  mimeTypes: string[];
  defaultSnippets?: CodeSnippet[];
  customCompletions?: CompletionItem[];
  hoverProviders?: HoverProvider[];
}

export interface CodeSnippet {
  label: string;
  documentation?: string;
  insertText: string;
  detail?: string;
  sortText?: string;
}

export interface CompletionItem {
  label: string;
  kind: monaco.languages.CompletionItemKind;
  documentation?: string;
  insertText: string;
  detail?: string;
  sortText?: string;
  insertTextRules?: monaco.languages.CompletionItemInsertTextRule;
}

export interface HoverProvider {
  pattern: RegExp;
  documentation: string;
}

// JavaScript/TypeScript Advanced Completions
export const jsCompletions: CompletionItem[] = [
  {
    label: 'useState',
    kind: monaco.languages.CompletionItemKind.Function,
    documentation: 'React useState hook for managing component state',
    insertText: 'const [${1:state}, set${1/(.*)/${1:/capitalize}/}] = useState(${2:initialValue});',
    detail: 'React Hook',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'useEffect',
    kind: monaco.languages.CompletionItemKind.Function,
    documentation: 'React useEffect hook for side effects',
    insertText: `useEffect(() => {
  \${1:// effect}
  return () => {
    \${2:// cleanup}
  };
}, [\${3:dependencies}]);`,
    detail: 'React Hook',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'async-function',
    kind: monaco.languages.CompletionItemKind.Snippet,
    documentation: 'Async function declaration',
    insertText: `async function \${1:functionName}(\${2:params}) {
  try {
    \${3:// async code}
  } catch (error) {
    console.error(error);
  }
}`,
    detail: 'Async Function',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'promise',
    kind: monaco.languages.CompletionItemKind.Snippet,
    documentation: 'Promise with then/catch',
    insertText: `new Promise((resolve, reject) => {
  \${1:// async operation}
})
.then(result => {
  \${2:// handle success}
})
.catch(error => {
  \${3:// handle error}
});`,
    detail: 'Promise Pattern',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'fetch-api',
    kind: monaco.languages.CompletionItemKind.Snippet,
    documentation: 'Fetch API with async/await',
    insertText: `const response = await fetch('\${1:url}', {
  method: '\${2:GET}',
  headers: {
    'Content-Type': 'application/json',
  },
  \${3:body: JSON.stringify(data),}
});
const data = await response.json();`,
    detail: 'Fetch API',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
];

// Python Advanced Completions
export const pythonCompletions: CompletionItem[] = [
  {
    label: 'def',
    kind: monaco.languages.CompletionItemKind.Keyword,
    documentation: 'Define a function',
    insertText: `def \${1:function_name}(\${2:parameters}):
    \${3:pass}`,
    detail: 'Function Definition',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'class',
    kind: monaco.languages.CompletionItemKind.Keyword,
    documentation: 'Define a class',
    insertText: `class \${1:ClassName}:
    def __init__(self\${2:, parameters}):
        \${3:pass}`,
    detail: 'Class Definition',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'try-except',
    kind: monaco.languages.CompletionItemKind.Snippet,
    documentation: 'Try-except block',
    insertText: `try:
    \${1:# code}
except \${2:Exception} as e:
    \${3:# handle exception}`,
    detail: 'Exception Handling',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'with-open',
    kind: monaco.languages.CompletionItemKind.Snippet,
    documentation: 'Open file with context manager',
    insertText: `with open('\${1:filename}', '\${2:r}') as f:
    \${3:content = f.read()}`,
    detail: 'File Operation',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'list-comp',
    kind: monaco.languages.CompletionItemKind.Snippet,
    documentation: 'List comprehension',
    insertText: '[\${1:expression} for \${2:item} in \${3:iterable} if \${4:condition}]',
    detail: 'List Comprehension',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'decorator',
    kind: monaco.languages.CompletionItemKind.Snippet,
    documentation: 'Decorator function',
    insertText: `def \${1:decorator}(func):
    def wrapper(*args, **kwargs):
        \${2:# before function}
        result = func(*args, **kwargs)
        \${3:# after function}
        return result
    return wrapper`,
    detail: 'Decorator Pattern',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
];

// Java Advanced Completions
export const javaCompletions: CompletionItem[] = [
  {
    label: 'class',
    kind: monaco.languages.CompletionItemKind.Keyword,
    documentation: 'Define a class',
    insertText: `public class \${1:ClassName} {
    \${2:// class body}
}`,
    detail: 'Class Definition',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'main',
    kind: monaco.languages.CompletionItemKind.Snippet,
    documentation: 'Main method',
    insertText: `public static void main(String[] args) {
    \${1:// code}
}`,
    detail: 'Main Method',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'for-loop',
    kind: monaco.languages.CompletionItemKind.Snippet,
    documentation: 'Enhanced for loop',
    insertText: 'for (\${1:Type} \${2:item} : \${3:collection}) {\n    \${4:// code}\n}',
    detail: 'Enhanced For Loop',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'try-catch',
    kind: monaco.languages.CompletionItemKind.Snippet,
    documentation: 'Try-catch block',
    insertText: `try {
    \${1:// code}
} catch (\${2:Exception} e) {
    \${3:// handle exception}
}`,
    detail: 'Exception Handling',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'interface',
    kind: monaco.languages.CompletionItemKind.Keyword,
    documentation: 'Define an interface',
    insertText: `public interface \${1:InterfaceName} {
    \${2:// interface methods}
}`,
    detail: 'Interface Definition',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
];

// C++ Advanced Completions
export const cppCompletions: CompletionItem[] = [
  {
    label: 'include',
    kind: monaco.languages.CompletionItemKind.Snippet,
    documentation: 'Include header file',
    insertText: '#include <\${1:iostream}>',
    detail: 'Include Directive',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'class',
    kind: monaco.languages.CompletionItemKind.Keyword,
    documentation: 'Define a class',
    insertText: `class \${1:ClassName} {
public:
    \${2:// public members}
private:
    \${3:// private members}
};`,
    detail: 'Class Definition',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'template',
    kind: monaco.languages.CompletionItemKind.Snippet,
    documentation: 'Template function',
    insertText: `template<typename \${1:T}>
\${2:T} \${3:functionName}(\${4:T param}) {
    \${5:// function body}
}`,
    detail: 'Template Function',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'vector',
    kind: monaco.languages.CompletionItemKind.Snippet,
    documentation: 'STL vector declaration',
    insertText: 'std::vector<\${1:int}> \${2:vec};',
    detail: 'STL Vector',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
];

// Go Advanced Completions
export const goCompletions: CompletionItem[] = [
  {
    label: 'func',
    kind: monaco.languages.CompletionItemKind.Keyword,
    documentation: 'Define a function',
    insertText: `func \${1:functionName}(\${2:params}) \${3:returnType} {
    \${4:// function body}
}`,
    detail: 'Function Definition',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'struct',
    kind: monaco.languages.CompletionItemKind.Keyword,
    documentation: 'Define a struct',
    insertText: `type \${1:StructName} struct {
    \${2:field} \${3:type}
}`,
    detail: 'Struct Definition',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'goroutine',
    kind: monaco.languages.CompletionItemKind.Snippet,
    documentation: 'Launch a goroutine',
    insertText: `go func() {
    \${1:// concurrent code}
}()`,
    detail: 'Goroutine',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'channel',
    kind: monaco.languages.CompletionItemKind.Snippet,
    documentation: 'Create a channel',
    insertText: 'ch := make(chan \${1:int}\${2:, bufferSize})',
    detail: 'Channel',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'defer',
    kind: monaco.languages.CompletionItemKind.Keyword,
    documentation: 'Defer function call',
    insertText: 'defer \${1:functionCall()}',
    detail: 'Defer Statement',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
];

// Rust Advanced Completions
export const rustCompletions: CompletionItem[] = [
  {
    label: 'fn',
    kind: monaco.languages.CompletionItemKind.Keyword,
    documentation: 'Define a function',
    insertText: `fn \${1:function_name}(\${2:params}) -> \${3:ReturnType} {
    \${4:// function body}
}`,
    detail: 'Function Definition',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'struct',
    kind: monaco.languages.CompletionItemKind.Keyword,
    documentation: 'Define a struct',
    insertText: `struct \${1:StructName} {
    \${2:field}: \${3:Type},
}`,
    detail: 'Struct Definition',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'impl',
    kind: monaco.languages.CompletionItemKind.Keyword,
    documentation: 'Implementation block',
    insertText: `impl \${1:StructName} {
    \${2:// methods}
}`,
    detail: 'Implementation Block',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'match',
    kind: monaco.languages.CompletionItemKind.Snippet,
    documentation: 'Match expression',
    insertText: `match \${1:expression} {
    \${2:pattern} => \${3:result},
    _ => \${4:default},
}`,
    detail: 'Match Expression',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'Result',
    kind: monaco.languages.CompletionItemKind.Snippet,
    documentation: 'Result type',
    insertText: 'Result<\${1:T}, \${2:E}>',
    detail: 'Result Type',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
];

// TypeScript specific completions
export const tsCompletions: CompletionItem[] = [
  ...jsCompletions,
  {
    label: 'interface',
    kind: monaco.languages.CompletionItemKind.Keyword,
    documentation: 'Define an interface',
    insertText: `interface \${1:InterfaceName} {
  \${2:property}: \${3:type};
}`,
    detail: 'Interface Definition',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'type',
    kind: monaco.languages.CompletionItemKind.Keyword,
    documentation: 'Define a type alias',
    insertText: 'type \${1:TypeName} = \${2:type};',
    detail: 'Type Alias',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'enum',
    kind: monaco.languages.CompletionItemKind.Keyword,
    documentation: 'Define an enum',
    insertText: `enum \${1:EnumName} {
  \${2:Value1},
  \${3:Value2},
}`,
    detail: 'Enum Definition',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
  {
    label: 'generic-function',
    kind: monaco.languages.CompletionItemKind.Snippet,
    documentation: 'Generic function',
    insertText: `function \${1:functionName}<T>(\${2:param}: T): T {
  \${3:return param;}
}`,
    detail: 'Generic Function',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  },
];

// Language-specific algorithm snippets
export const algorithmSnippets: { [key: string]: CodeSnippet[] } = {
  javascript: [
    {
      label: 'binary-search',
      documentation: 'Binary search algorithm',
      insertText: `function binarySearch(arr, target) {
  let left = 0;
  let right = arr.length - 1;
  
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  
  return -1;
}`,
      detail: 'Algorithm: Binary Search',
    },
    {
      label: 'quicksort',
      documentation: 'QuickSort algorithm',
      insertText: `function quickSort(arr) {
  if (arr.length <= 1) return arr;
  
  const pivot = arr[Math.floor(arr.length / 2)];
  const left = arr.filter(x => x < pivot);
  const middle = arr.filter(x => x === pivot);
  const right = arr.filter(x => x > pivot);
  
  return [...quickSort(left), ...middle, ...quickSort(right)];
}`,
      detail: 'Algorithm: QuickSort',
    },
  ],
  python: [
    {
      label: 'binary-search',
      documentation: 'Binary search algorithm',
      insertText: `def binary_search(arr, target):
    left, right = 0, len(arr) - 1
    
    while left <= right:
        mid = (left + right) // 2
        
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    
    return -1`,
      detail: 'Algorithm: Binary Search',
    },
    {
      label: 'quicksort',
      documentation: 'QuickSort algorithm',
      insertText: `def quicksort(arr):
    if len(arr) <= 1:
        return arr
    
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    
    return quicksort(left) + middle + quicksort(right)`,
      detail: 'Algorithm: QuickSort',
    },
  ],
  java: [
    {
      label: 'binary-search',
      documentation: 'Binary search algorithm',
      insertText: `public int binarySearch(int[] arr, int target) {
    int left = 0;
    int right = arr.length - 1;
    
    while (left <= right) {
        int mid = left + (right - left) / 2;
        
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    
    return -1;
}`,
      detail: 'Algorithm: Binary Search',
    },
  ],
};

// Configure Monaco editor with enhanced IntelliSense
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function configureMonacoIntelliSense(monaco: any, language: string) {
  let completions: CompletionItem[] = [];
  let snippets: CodeSnippet[] = [];

  // Select completions based on language
  switch (language) {
    case 'javascript':
      completions = jsCompletions;
      snippets = algorithmSnippets.javascript || [];
      break;
    case 'typescript':
      completions = tsCompletions;
      snippets = algorithmSnippets.javascript || [];
      break;
    case 'python':
      completions = pythonCompletions;
      snippets = algorithmSnippets.python || [];
      break;
    case 'java':
      completions = javaCompletions;
      snippets = algorithmSnippets.java || [];
      break;
    case 'cpp':
    case 'c':
      completions = cppCompletions;
      break;
    case 'go':
      completions = goCompletions;
      break;
    case 'rust':
      completions = rustCompletions;
      break;
  }

  // Register completion item provider
  return monaco.languages.registerCompletionItemProvider(language, {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    provideCompletionItems: (model: any, position: any) => {
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };

      const suggestions = [
        ...completions.map(item => ({
          ...item,
          range,
        })),
        ...snippets.map(snippet => ({
          label: snippet.label,
          kind: monaco.languages.CompletionItemKind.Snippet,
          documentation: snippet.documentation,
          insertText: snippet.insertText,
          detail: snippet.detail,
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range,
        })),
      ];

      return { suggestions };
    },
  });
}

// Configure syntax validation and error checking
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function configureSyntaxValidation(monaco: any, language: string) {
  // Configure diagnostic options based on language
  if (language === 'javascript' || language === 'typescript') {
    monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: false,
      noSyntaxValidation: false,
      noSuggestionDiagnostics: false,
    });

    monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
      target: monaco.languages.typescript.ScriptTarget.Latest,
      allowNonTsExtensions: true,
      moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
      module: monaco.languages.typescript.ModuleKind.CommonJS,
      noEmit: true,
      esModuleInterop: true,
      jsx: monaco.languages.typescript.JsxEmit.React,
      reactNamespace: 'React',
      allowJs: true,
      checkJs: true,
    });
  }
}

// Advanced editor options
export const advancedEditorOptions = {
  fontSize: 14,
  fontFamily: "'Fira Code', 'Cascadia Code', Consolas, 'Courier New', monospace",
  fontLigatures: true,
  lineNumbers: 'on' as const,
  minimap: {
    enabled: true,
    showSlider: 'mouseover' as const,
  },
  scrollbar: {
    vertical: 'auto' as const,
    horizontal: 'auto' as const,
    useShadows: false,
    verticalScrollbarSize: 10,
    horizontalScrollbarSize: 10,
  },
  wordWrap: 'on' as const,
  automaticLayout: true,
  suggestOnTriggerCharacters: true,
  quickSuggestions: {
    other: true,
    comments: false,
    strings: true,
  },
  parameterHints: {
    enabled: true,
  },
  formatOnType: true,
  formatOnPaste: true,
  autoClosingBrackets: 'always' as const,
  autoClosingQuotes: 'always' as const,
  autoSurround: 'languageDefined' as const,
  autoIndent: 'full' as const,
  suggest: {
    showMethods: true,
    showFunctions: true,
    showConstructors: true,
    showFields: true,
    showVariables: true,
    showClasses: true,
    showStructs: true,
    showInterfaces: true,
    showModules: true,
    showProperties: true,
    showEvents: true,
    showOperators: true,
    showUnits: true,
    showValues: true,
    showConstants: true,
    showEnums: true,
    showEnumMembers: true,
    showKeywords: true,
    showWords: true,
    showColors: true,
    showFiles: true,
    showReferences: true,
    showFolders: true,
    showTypeParameters: true,
    showSnippets: true,
    showUsers: true,
    showIssues: true,
  },
  inlineSuggest: {
    enabled: true,
  },
  bracketPairColorization: {
    enabled: true,
  },
  guides: {
    bracketPairs: true,
    indentation: true,
  },
  hover: {
    enabled: true,
    delay: 300,
  },
  foldingStrategy: 'indentation' as const,
  folding: true,
  renderLineHighlight: 'all' as const,
  cursorBlinking: 'smooth' as const,
  cursorSmoothCaretAnimation: 'on' as const,
  smoothScrolling: true,
};