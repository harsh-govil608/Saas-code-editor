export const EXTENDED_LANGUAGES = [
  { id: "javascript", name: "JavaScript", icon: "/javascript.png", monacoId: "javascript" },
  { id: "typescript", name: "TypeScript", icon: "/typescript.png", monacoId: "typescript" },
  { id: "python", name: "Python", icon: "/python.png", monacoId: "python" },
  { id: "java", name: "Java", icon: "/java.png", monacoId: "java" },
  { id: "cpp", name: "C++", icon: "/cpp.png", monacoId: "cpp" },
  { id: "csharp", name: "C#", icon: "/csharp.png", monacoId: "csharp" },
  { id: "go", name: "Go", icon: "/go.png", monacoId: "go" },
  { id: "rust", name: "Rust", icon: "/rust.png", monacoId: "rust" },
  { id: "ruby", name: "Ruby", icon: "/ruby.png", monacoId: "ruby" },
  { id: "swift", name: "Swift", icon: "/swift.png", monacoId: "swift" },
  { id: "kotlin", name: "Kotlin", icon: "/kotlin.png", monacoId: "kotlin" },
  { id: "php", name: "PHP", icon: "/php.png", monacoId: "php" },
] as const;

export type LanguageId = typeof EXTENDED_LANGUAGES[number]['id'];

export const LANGUAGE_CONFIGS = {
  javascript: {
    defaultCode: `// JavaScript Solution
function solution() {
  // Write your code here
  
}

// Test your solution
console.log(solution());`,
    compilerOptions: {
      target: "ES2020",
      allowNonTsExtensions: true,
      allowJs: true,
    },
  },
  typescript: {
    defaultCode: `// TypeScript Solution
function solution(): any {
  // Write your code here
  
}

// Test your solution
console.log(solution());`,
    compilerOptions: {
      target: "ES2020",
      module: "commonjs",
      strict: true,
    },
  },
  python: {
    defaultCode: `# Python Solution
def solution():
    # Write your code here
    pass

# Test your solution
if __name__ == "__main__":
    print(solution())`,
  },
  java: {
    defaultCode: `// Java Solution
public class Solution {
    public static void main(String[] args) {
        // Test your solution here
        Solution sol = new Solution();
        
    }
    
    public void solve() {
        // Write your code here
        
    }
}`,
  },
  cpp: {
    defaultCode: `// C++ Solution
#include <iostream>
#include <vector>
#include <string>
using namespace std;

class Solution {
public:
    void solve() {
        // Write your code here
        
    }
};

int main() {
    Solution solution;
    solution.solve();
    return 0;
}`,
  },
  csharp: {
    defaultCode: `// C# Solution
using System;
using System.Collections.Generic;

public class Solution {
    public static void Main(string[] args) {
        // Test your solution here
        Solution sol = new Solution();
        sol.Solve();
    }
    
    public void Solve() {
        // Write your code here
        
    }
}`,
  },
  go: {
    defaultCode: `// Go Solution
package main

import "fmt"

func solution() {
    // Write your code here
    
}

func main() {
    solution()
}`,
  },
  rust: {
    defaultCode: `// Rust Solution
fn solution() {
    // Write your code here
    
}

fn main() {
    solution();
}`,
  },
  ruby: {
    defaultCode: `# Ruby Solution
def solution
  # Write your code here
  
end

# Test your solution
puts solution`,
  },
  swift: {
    defaultCode: `// Swift Solution
import Foundation

func solution() {
    // Write your code here
    
}

// Test your solution
solution()`,
  },
  kotlin: {
    defaultCode: `// Kotlin Solution
fun solution() {
    // Write your code here
    
}

fun main() {
    solution()
}`,
  },
  php: {
    defaultCode: `<?php
// PHP Solution
function solution() {
    // Write your code here
    
}

// Test your solution
echo solution();
?>`,
  },
};