export const EXTENDED_LANGUAGES = [
  {
    id: 'javascript',
    name: 'JavaScript',
    extension: 'js',
    icon: '🟨',
    monaco: 'javascript',
    description: 'Dynamic, interpreted programming language',
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    extension: 'ts',
    icon: '🔷',
    monaco: 'typescript',
    description: 'Typed superset of JavaScript',
  },
  {
    id: 'python',
    name: 'Python',
    extension: 'py',
    icon: '🐍',
    monaco: 'python',
    description: 'High-level, interpreted language',
  },
  {
    id: 'java',
    name: 'Java',
    extension: 'java',
    icon: '☕',
    monaco: 'java',
    description: 'Object-oriented, platform-independent',
  },
  {
    id: 'cpp',
    name: 'C++',
    extension: 'cpp',
    icon: '🔵',
    monaco: 'cpp',
    description: 'High-performance system programming',
  },
  {
    id: 'c',
    name: 'C',
    extension: 'c',
    icon: '🔷',
    monaco: 'c',
    description: 'Low-level system programming',
  },
  {
    id: 'csharp',
    name: 'C#',
    extension: 'cs',
    icon: '🟣',
    monaco: 'csharp',
    description: 'Modern, object-oriented language',
  },
  {
    id: 'go',
    name: 'Go',
    extension: 'go',
    icon: '🔵',
    monaco: 'go',
    description: 'Efficient, concurrent programming',
  },
  {
    id: 'rust',
    name: 'Rust',
    extension: 'rs',
    icon: '🦀',
    monaco: 'rust',
    description: 'Memory-safe system programming',
  },
  {
    id: 'ruby',
    name: 'Ruby',
    extension: 'rb',
    icon: '💎',
    monaco: 'ruby',
    description: 'Dynamic, object-oriented scripting',
  },
  {
    id: 'swift',
    name: 'Swift',
    extension: 'swift',
    icon: '🍎',
    monaco: 'swift',
    description: 'Modern language for iOS/macOS',
  },
  {
    id: 'kotlin',
    name: 'Kotlin',
    extension: 'kt',
    icon: '🟠',
    monaco: 'kotlin',
    description: 'Modern JVM language',
  },
  {
    id: 'php',
    name: 'PHP',
    extension: 'php',
    icon: '🐘',
    monaco: 'php',
    description: 'Server-side web development',
  },
  {
    id: 'html',
    name: 'HTML',
    extension: 'html',
    icon: '🌐',
    monaco: 'html',
    description: 'Markup language for web pages',
  },
  {
    id: 'css',
    name: 'CSS',
    extension: 'css',
    icon: '🎨',
    monaco: 'css',
    description: 'Styling for web pages',
  },
  {
    id: 'sql',
    name: 'SQL',
    extension: 'sql',
    icon: '🗃️',
    monaco: 'sql',
    description: 'Database query language',
  },
  {
    id: 'r',
    name: 'R',
    extension: 'r',
    icon: '📊',
    monaco: 'r',
    description: 'Statistical computing',
  },
  {
    id: 'scala',
    name: 'Scala',
    extension: 'scala',
    icon: '🔺',
    monaco: 'scala',
    description: 'Functional JVM language',
  },
] as const;

export type ExtendedLanguageId = typeof EXTENDED_LANGUAGES[number]['id'];

// Starter code templates for all languages
export const LANGUAGE_TEMPLATES: Record<string, string> = {
  javascript: `// JavaScript Solution
function solution(input) {
    // Your code here
    return result;
}

// Test the function
console.log(solution("test"));`,

  typescript: `// TypeScript Solution
function solution(input: string): string {
    // Your code here
    let result: string = "";
    return result;
}

// Test the function
console.log(solution("test"));`,

  python: `# Python Solution
def solution(input):
    """
    Solve the problem here
    """
    # Your code here
    result = ""
    return result

# Test the function
if __name__ == "__main__":
    print(solution("test"))`,

  java: `// Java Solution
public class Solution {
    public static String solution(String input) {
        // Your code here
        String result = "";
        return result;
    }
    
    public static void main(String[] args) {
        System.out.println(solution("test"));
    }
}`,

  cpp: `// C++ Solution
#include <iostream>
#include <string>
#include <vector>
using namespace std;

string solution(string input) {
    // Your code here
    string result = "";
    return result;
}

int main() {
    cout << solution("test") << endl;
    return 0;
}`,

  c: `// C Solution
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char* solution(char* input) {
    // Your code here
    char* result = (char*)malloc(100 * sizeof(char));
    strcpy(result, "");
    return result;
}

int main() {
    printf("%s\\n", solution("test"));
    return 0;
}`,

  csharp: `// C# Solution
using System;

public class Solution {
    public static string Solve(string input) {
        // Your code here
        string result = "";
        return result;
    }
    
    public static void Main(string[] args) {
        Console.WriteLine(Solve("test"));
    }
}`,

  go: `// Go Solution
package main

import "fmt"

func solution(input string) string {
    // Your code here
    result := ""
    return result
}

func main() {
    fmt.Println(solution("test"))
}`,

  rust: `// Rust Solution
fn solution(input: &str) -> String {
    // Your code here
    let result = String::new();
    result
}

fn main() {
    println!("{}", solution("test"));
}`,

  ruby: `# Ruby Solution
def solution(input)
  # Your code here
  result = ""
  result
end

# Test the function
puts solution("test")`,

  swift: `// Swift Solution
import Foundation

func solution(_ input: String) -> String {
    // Your code here
    let result = ""
    return result
}

// Test the function
print(solution("test"))`,

  kotlin: `// Kotlin Solution
fun solution(input: String): String {
    // Your code here
    val result = ""
    return result
}

fun main() {
    println(solution("test"))
}`,

  php: `<?php
// PHP Solution
function solution($input) {
    // Your code here
    $result = "";
    return $result;
}

// Test the function
echo solution("test");
?>`,

  html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
    <h1>Hello World</h1>
    <script>
        // JavaScript code here
    </script>
</body>
</html>`,

  css: `/* CSS Styles */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: 'Segoe UI', system-ui, sans-serif;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #ffffff;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
}`,

  sql: `-- SQL Query
SELECT * FROM users
WHERE active = true
ORDER BY created_at DESC;

-- Create table example
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`,

  r: `# R Solution
solution <- function(input) {
  # Your code here
  result <- ""
  return(result)
}

# Test the function
print(solution("test"))`,

  scala: `// Scala Solution
object Solution {
  def solution(input: String): String = {
    // Your code here
    val result = ""
    result
  }
  
  def main(args: Array[String]): Unit = {
    println(solution("test"))
  }
}`,
};

// Algorithm templates for common problems
export const ALGORITHM_TEMPLATES: Record<string, Record<string, string>> = {
  'two-sum': {
    javascript: `function twoSum(nums, target) {
    const map = new Map();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (map.has(complement)) {
            return [map.get(complement), i];
        }
        map.set(nums[i], i);
    }
    return [];
}`,
    python: `def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []`,
    java: `public int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> map = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        int complement = target - nums[i];
        if (map.containsKey(complement)) {
            return new int[] { map.get(complement), i };
        }
        map.put(nums[i], i);
    }
    return new int[] {};
}`,
  },
  'binary-search': {
    javascript: `function binarySearch(arr, target) {
    let left = 0, right = arr.length - 1;
    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        if (arr[mid] === target) return mid;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}`,
    python: `def binary_search(arr, target):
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
    cpp: `int binarySearch(vector<int>& arr, int target) {
    int left = 0, right = arr.size() - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}`,
  },
  'dfs': {
    javascript: `function dfs(graph, start, visited = new Set()) {
    visited.add(start);
    console.log(start);
    
    for (const neighbor of graph[start]) {
        if (!visited.has(neighbor)) {
            dfs(graph, neighbor, visited);
        }
    }
    return visited;
}`,
    python: `def dfs(graph, start, visited=None):
    if visited is None:
        visited = set()
    
    visited.add(start)
    print(start)
    
    for neighbor in graph[start]:
        if neighbor not in visited:
            dfs(graph, neighbor, visited)
    
    return visited`,
  },
  'bfs': {
    javascript: `function bfs(graph, start) {
    const visited = new Set([start]);
    const queue = [start];
    
    while (queue.length > 0) {
        const node = queue.shift();
        console.log(node);
        
        for (const neighbor of graph[node]) {
            if (!visited.has(neighbor)) {
                visited.add(neighbor);
                queue.push(neighbor);
            }
        }
    }
    return visited;
}`,
    python: `from collections import deque

def bfs(graph, start):
    visited = {start}
    queue = deque([start])
    
    while queue:
        node = queue.popleft()
        print(node)
        
        for neighbor in graph[node]:
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)
    
    return visited`,
  },
};