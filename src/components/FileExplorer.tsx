"use client";

import { useState, useCallback } from "react";
import { 
  Folder, 
  File, 
  FolderOpen, 
  Plus, 
  Trash2, 
  Edit3, 
  Save,
  X,
  Search,
  Filter,
  Download,
  Upload,
  FolderPlus,
  FilePlus,
  Code,
  FileText,
  Image,
  FileJson,
  GitBranch,
  MoreVertical,
  Copy,
  Scissors,
  Clipboard
} from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "./ui/context-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Badge } from "./ui/badge";
import { toast } from "react-hot-toast";

interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  path: string;
  children?: FileNode[];
  content?: string;
  language?: string;
  size?: number;
  modified?: Date;
  isOpen?: boolean;
  isEditing?: boolean;
}

interface FileExplorerProps {
  onFileSelect?: (file: FileNode) => void;
  onFileCreate?: (file: FileNode) => void;
  onFileDelete?: (file: FileNode) => void;
  onFileRename?: (file: FileNode, newName: string) => void;
}

export default function FileExplorer({ 
  onFileSelect, 
  onFileCreate, 
  onFileDelete,
  onFileRename 
}: FileExplorerProps) {
  const [files, setFiles] = useState<FileNode[]>([
    {
      id: '1',
      name: 'src',
      type: 'folder',
      path: '/src',
      isOpen: true,
      children: [
        {
          id: '2',
          name: 'components',
          type: 'folder',
          path: '/src/components',
          isOpen: false,
          children: [
            {
              id: '3',
              name: 'Button.tsx',
              type: 'file',
              path: '/src/components/Button.tsx',
              language: 'typescript',
              size: 2048,
              modified: new Date()
            },
            {
              id: '4',
              name: 'Card.tsx',
              type: 'file',
              path: '/src/components/Card.tsx',
              language: 'typescript',
              size: 1536,
              modified: new Date()
            }
          ]
        },
        {
          id: '5',
          name: 'utils',
          type: 'folder',
          path: '/src/utils',
          children: [
            {
              id: '6',
              name: 'helpers.ts',
              type: 'file',
              path: '/src/utils/helpers.ts',
              language: 'typescript',
              size: 3072,
              modified: new Date()
            }
          ]
        },
        {
          id: '7',
          name: 'App.tsx',
          type: 'file',
          path: '/src/App.tsx',
          language: 'typescript',
          size: 4096,
          modified: new Date()
        },
        {
          id: '8',
          name: 'index.css',
          type: 'file',
          path: '/src/index.css',
          language: 'css',
          size: 1024,
          modified: new Date()
        }
      ]
    },
    {
      id: '9',
      name: 'public',
      type: 'folder',
      path: '/public',
      children: [
        {
          id: '10',
          name: 'index.html',
          type: 'file',
          path: '/public/index.html',
          language: 'html',
          size: 512,
          modified: new Date()
        }
      ]
    },
    {
      id: '11',
      name: 'package.json',
      type: 'file',
      path: '/package.json',
      language: 'json',
      size: 1024,
      modified: new Date()
    },
    {
      id: '12',
      name: 'README.md',
      type: 'file',
      path: '/README.md',
      language: 'markdown',
      size: 2048,
      modified: new Date()
    }
  ]);

  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingNode, setEditingNode] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [copiedFile, setCopiedFile] = useState<FileNode | null>(null);
  const [cutFile, setCutFile] = useState<FileNode | null>(null);

  const getFileIcon = (node: FileNode) => {
    if (node.type === 'folder') {
      return node.isOpen ? <FolderOpen className="h-4 w-4" /> : <Folder className="h-4 w-4" />;
    }
    
    const ext = node.name.split('.').pop()?.toLowerCase();
    switch(ext) {
      case 'ts':
      case 'tsx':
      case 'js':
      case 'jsx':
        return <Code className="h-4 w-4 text-blue-500" />;
      case 'json':
        return <FileJson className="h-4 w-4 text-yellow-500" />;
      case 'md':
        return <FileText className="h-4 w-4 text-gray-500" />;
      case 'css':
      case 'scss':
        return <FileText className="h-4 w-4 text-purple-500" />;
      case 'html':
        return <FileText className="h-4 w-4 text-orange-500" />;
      case 'png':
      case 'jpg':
      case 'svg':
        return <Image className="h-4 w-4 text-green-500" />;
      default:
        return <File className="h-4 w-4" />;
    }
  };

  const toggleFolder = (nodeId: string) => {
    const updateNode = (nodes: FileNode[]): FileNode[] => {
      return nodes.map(node => {
        if (node.id === nodeId) {
          return { ...node, isOpen: !node.isOpen };
        }
        if (node.children) {
          return { ...node, children: updateNode(node.children) };
        }
        return node;
      });
    };
    setFiles(updateNode(files));
  };

  const handleFileClick = (node: FileNode) => {
    if (node.type === 'folder') {
      toggleFolder(node.id);
    } else {
      setSelectedFile(node);
      onFileSelect?.(node);
    }
  };

  const startEditing = (node: FileNode) => {
    setEditingNode(node.id);
    setNewName(node.name);
  };

  const saveEdit = (node: FileNode) => {
    if (newName.trim() && newName !== node.name) {
      const updateNodeName = (nodes: FileNode[]): FileNode[] => {
        return nodes.map(n => {
          if (n.id === node.id) {
            return { ...n, name: newName };
          }
          if (n.children) {
            return { ...n, children: updateNodeName(n.children) };
          }
          return n;
        });
      };
      setFiles(updateNodeName(files));
      onFileRename?.(node, newName);
      toast.success(`Renamed to ${newName}`);
    }
    setEditingNode(null);
    setNewName("");
  };

  const cancelEdit = () => {
    setEditingNode(null);
    setNewName("");
  };

  const createNewFile = (parentId?: string) => {
    const newFile: FileNode = {
      id: Date.now().toString(),
      name: 'untitled.txt',
      type: 'file',
      path: '/untitled.txt',
      size: 0,
      modified: new Date()
    };

    if (parentId) {
      const addToFolder = (nodes: FileNode[]): FileNode[] => {
        return nodes.map(node => {
          if (node.id === parentId && node.children) {
            return { 
              ...node, 
              children: [...node.children, newFile],
              isOpen: true 
            };
          }
          if (node.children) {
            return { ...node, children: addToFolder(node.children) };
          }
          return node;
        });
      };
      setFiles(addToFolder(files));
    } else {
      setFiles([...files, newFile]);
    }
    
    onFileCreate?.(newFile);
    toast.success("New file created");
    startEditing(newFile);
  };

  const createNewFolder = (parentId?: string) => {
    const newFolder: FileNode = {
      id: Date.now().toString(),
      name: 'New Folder',
      type: 'folder',
      path: '/new-folder',
      children: [],
      isOpen: true
    };

    if (parentId) {
      const addToFolder = (nodes: FileNode[]): FileNode[] => {
        return nodes.map(node => {
          if (node.id === parentId && node.children) {
            return { 
              ...node, 
              children: [...node.children, newFolder],
              isOpen: true 
            };
          }
          if (node.children) {
            return { ...node, children: addToFolder(node.children) };
          }
          return node;
        });
      };
      setFiles(addToFolder(files));
    } else {
      setFiles([...files, newFolder]);
    }
    
    toast.success("New folder created");
    startEditing(newFolder);
  };

  const deleteNode = (nodeToDelete: FileNode) => {
    const removeNode = (nodes: FileNode[]): FileNode[] => {
      return nodes.filter(node => {
        if (node.id === nodeToDelete.id) {
          return false;
        }
        if (node.children) {
          node.children = removeNode(node.children);
        }
        return true;
      });
    };
    
    setFiles(removeNode(files));
    onFileDelete?.(nodeToDelete);
    toast.success(`Deleted ${nodeToDelete.name}`);
  };

  const copyNode = (node: FileNode) => {
    setCopiedFile(node);
    setCutFile(null);
    toast.success(`Copied ${node.name}`);
  };

  const cutNode = (node: FileNode) => {
    setCutFile(node);
    setCopiedFile(null);
    toast.success(`Cut ${node.name}`);
  };

  const pasteNode = (targetFolder: FileNode) => {
    if (!copiedFile && !cutFile) return;
    
    const nodeToPaste = copiedFile || cutFile;
    if (!nodeToPaste) return;

    const newNode = { 
      ...nodeToPaste, 
      id: Date.now().toString(),
      name: copiedFile ? `${nodeToPaste.name} (copy)` : nodeToPaste.name
    };

    const addToFolder = (nodes: FileNode[]): FileNode[] => {
      return nodes.map(node => {
        if (node.id === targetFolder.id && node.children) {
          return { 
            ...node, 
            children: [...node.children, newNode],
            isOpen: true 
          };
        }
        if (node.children) {
          return { ...node, children: addToFolder(node.children) };
        }
        return node;
      });
    };

    if (cutFile) {
      deleteNode(cutFile);
    }

    setFiles(addToFolder(files));
    setCopiedFile(null);
    setCutFile(null);
    toast.success(`Pasted ${newNode.name}`);
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '0 B';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
  };

  const renderFileTree = (nodes: FileNode[], level = 0) => {
    const filteredNodes = searchQuery 
      ? nodes.filter(node => 
          node.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (node.children?.some(child => 
            child.name.toLowerCase().includes(searchQuery.toLowerCase())
          ))
        )
      : nodes;

    return filteredNodes.map(node => (
      <div key={node.id}>
        <ContextMenu>
          <ContextMenuTrigger>
            <div
              className={`
                flex items-center gap-2 px-2 py-1 hover:bg-accent rounded cursor-pointer
                ${selectedFile?.id === node.id ? 'bg-accent' : ''}
                ${cutFile?.id === node.id ? 'opacity-50' : ''}
              `}
              style={{ paddingLeft: `${level * 16 + 8}px` }}
              onClick={() => handleFileClick(node)}
            >
              {getFileIcon(node)}
              {editingNode === node.id ? (
                <div className="flex items-center gap-1 flex-1">
                  <Input
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit(node);
                      if (e.key === 'Escape') cancelEdit();
                    }}
                    className="h-6 text-xs"
                    autoFocus
                    onClick={(e) => e.stopPropagation()}
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      saveEdit(node);
                    }}
                  >
                    <Save className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      cancelEdit();
                    }}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <>
                  <span className="text-sm flex-1">{node.name}</span>
                  {node.type === 'file' && node.size && (
                    <span className="text-xs text-muted-foreground">
                      {formatFileSize(node.size)}
                    </span>
                  )}
                </>
              )}
            </div>
          </ContextMenuTrigger>
          <ContextMenuContent>
            {node.type === 'folder' && (
              <>
                <ContextMenuItem onClick={() => createNewFile(node.id)}>
                  <FilePlus className="mr-2 h-4 w-4" />
                  New File
                </ContextMenuItem>
                <ContextMenuItem onClick={() => createNewFolder(node.id)}>
                  <FolderPlus className="mr-2 h-4 w-4" />
                  New Folder
                </ContextMenuItem>
                <ContextMenuSeparator />
              </>
            )}
            <ContextMenuItem onClick={() => startEditing(node)}>
              <Edit3 className="mr-2 h-4 w-4" />
              Rename
            </ContextMenuItem>
            <ContextMenuItem onClick={() => copyNode(node)}>
              <Copy className="mr-2 h-4 w-4" />
              Copy
            </ContextMenuItem>
            <ContextMenuItem onClick={() => cutNode(node)}>
              <Scissors className="mr-2 h-4 w-4" />
              Cut
            </ContextMenuItem>
            {node.type === 'folder' && (copiedFile || cutFile) && (
              <ContextMenuItem onClick={() => pasteNode(node)}>
                <Clipboard className="mr-2 h-4 w-4" />
                Paste
              </ContextMenuItem>
            )}
            <ContextMenuSeparator />
            <ContextMenuItem 
              onClick={() => deleteNode(node)}
              className="text-red-600"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
        
        {node.type === 'folder' && node.isOpen && node.children && (
          <div>{renderFileTree(node.children, level + 1)}</div>
        )}
      </div>
    ));
  };

  return (
    <div className="flex flex-col h-full bg-background border-r">
      <div className="p-3 border-b">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold">Explorer</h3>
          <div className="flex gap-1">
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0"
              onClick={() => createNewFile()}
            >
              <FilePlus className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0"
              onClick={() => createNewFolder()}
            >
              <FolderPlus className="h-4 w-4" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Upload className="mr-2 h-4 w-4" />
                  Import Files
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Download className="mr-2 h-4 w-4" />
                  Export Project
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <GitBranch className="mr-2 h-4 w-4" />
                  Git Status
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        
        <div className="relative">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 h-8 text-xs"
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2">
          {renderFileTree(files)}
        </div>
      </ScrollArea>

      {selectedFile && (
        <div className="p-3 border-t">
          <div className="text-xs text-muted-foreground">
            <div className="font-medium mb-1">{selectedFile.name}</div>
            <div className="space-y-1">
              {selectedFile.size && (
                <div>Size: {formatFileSize(selectedFile.size)}</div>
              )}
              {selectedFile.modified && (
                <div>Modified: {selectedFile.modified.toLocaleDateString()}</div>
              )}
              {selectedFile.language && (
                <Badge variant="secondary" className="text-xs">
                  {selectedFile.language}
                </Badge>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}