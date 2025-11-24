"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Avatar, AvatarFallback } from "./ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { 
  GitBranch, 
  GitCommit, 
  GitMerge,
  GitPullRequest,
  Plus,
  Check,
  X,
  Clock,
  FileText,
  AlertCircle,
  ChevronRight,
  Download,
  Upload,
  RefreshCw,
  History,
  User,
  Calendar,
  Hash,
  ArrowUp,
  ArrowDown,
  GitFork
} from "lucide-react";
import { toast } from "react-hot-toast";

interface GitCommitInfo {
  id: string;
  message: string;
  author: string;
  date: Date;
  files: number;
  additions: number;
  deletions: number;
}

interface GitBranchInfo {
  name: string;
  isActive: boolean;
  ahead: number;
  behind: number;
  lastCommit: Date;
}

interface GitFileChange {
  path: string;
  status: 'added' | 'modified' | 'deleted';
  additions: number;
  deletions: number;
}

export default function GitIntegration() {
  const [currentBranch, setCurrentBranch] = useState("main");
  const [branches] = useState<GitBranchInfo[]>([
    { name: "main", isActive: true, ahead: 0, behind: 0, lastCommit: new Date() },
    { name: "feature/auth", isActive: false, ahead: 3, behind: 1, lastCommit: new Date(Date.now() - 86400000) },
    { name: "bugfix/login", isActive: false, ahead: 1, behind: 0, lastCommit: new Date(Date.now() - 172800000) },
    { name: "develop", isActive: false, ahead: 5, behind: 2, lastCommit: new Date(Date.now() - 259200000) }
  ]);
  
  const [commits] = useState<GitCommitInfo[]>([
    {
      id: "abc123",
      message: "Add authentication system",
      author: "John Doe",
      date: new Date(),
      files: 5,
      additions: 120,
      deletions: 30
    },
    {
      id: "def456",
      message: "Fix login bug and improve error handling",
      author: "Jane Smith",
      date: new Date(Date.now() - 3600000),
      files: 3,
      additions: 45,
      deletions: 12
    },
    {
      id: "ghi789",
      message: "Update dependencies and refactor utils",
      author: "Bob Johnson",
      date: new Date(Date.now() - 7200000),
      files: 8,
      additions: 200,
      deletions: 150
    },
    {
      id: "jkl012",
      message: "Initial commit",
      author: "Alice Williams",
      date: new Date(Date.now() - 86400000),
      files: 15,
      additions: 500,
      deletions: 0
    }
  ]);

  const [stagedFiles] = useState<GitFileChange[]>([
    { path: "src/components/Auth.tsx", status: "added", additions: 50, deletions: 0 },
    { path: "src/utils/validation.ts", status: "modified", additions: 20, deletions: 10 },
    { path: "src/styles/old.css", status: "deleted", additions: 0, deletions: 100 }
  ]);

  const [unstagedFiles] = useState<GitFileChange[]>([
    { path: "README.md", status: "modified", additions: 5, deletions: 2 },
    { path: "package.json", status: "modified", additions: 3, deletions: 1 }
  ]);

  const [commitMessage, setCommitMessage] = useState("");
  const [newBranchName, setNewBranchName] = useState("");
  const [selectedCommit, setSelectedCommit] = useState<GitCommitInfo | null>(null);
  const [showCreateBranch, setShowCreateBranch] = useState(false);
  const [showMerge, setShowMerge] = useState(false);
  const [mergeBranch, setMergeBranch] = useState("");

  const handleCommit = () => {
    if (!commitMessage.trim()) {
      toast.error("Please enter a commit message");
      return;
    }
    toast.success(`Committed: ${commitMessage}`);
    setCommitMessage("");
  };

  const handleCreateBranch = () => {
    if (!newBranchName.trim()) {
      toast.error("Please enter a branch name");
      return;
    }
    toast.success(`Created branch: ${newBranchName}`);
    setNewBranchName("");
    setShowCreateBranch(false);
  };

  const handleCheckout = (branchName: string) => {
    setCurrentBranch(branchName);
    toast.success(`Switched to branch: ${branchName}`);
  };

  const handlePull = () => {
    toast.success("Pulled latest changes from remote");
  };

  const handlePush = () => {
    toast.success("Pushed changes to remote");
  };

  const handleMerge = () => {
    if (!mergeBranch) {
      toast.error("Please select a branch to merge");
      return;
    }
    toast.success(`Merged ${mergeBranch} into ${currentBranch}`);
    setShowMerge(false);
    setMergeBranch("");
  };

  const handleStageFile = (file: GitFileChange) => {
    toast.success(`Staged: ${file.path}`);
  };

  const handleUnstageFile = (file: GitFileChange) => {
    toast.success(`Unstaged: ${file.path}`);
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'added': return 'text-green-500';
      case 'modified': return 'text-yellow-500';
      case 'deleted': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'added': return <Plus className="h-4 w-4" />;
      case 'modified': return <FileText className="h-4 w-4" />;
      case 'deleted': return <X className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / 3600000);
    
    if (hours < 1) return "Just now";
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="flex flex-col h-full">
      <Card className="flex-1 flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GitBranch className="h-5 w-5" />
              Git Version Control
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={handlePull}>
                <Download className="mr-2 h-4 w-4" />
                Pull
              </Button>
              <Button size="sm" variant="outline" onClick={handlePush}>
                <Upload className="mr-2 h-4 w-4" />
                Push
              </Button>
              <Button size="sm" variant="outline">
                <RefreshCw className="mr-2 h-4 w-4" />
                Fetch
              </Button>
            </div>
          </CardTitle>
          <CardDescription>
            Current branch: <Badge variant="secondary">{currentBranch}</Badge>
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          <Tabs defaultValue="changes" className="flex-1 flex flex-col">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="changes">Changes</TabsTrigger>
              <TabsTrigger value="commits">Commits</TabsTrigger>
              <TabsTrigger value="branches">Branches</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>

            {/* Changes Tab */}
            <TabsContent value="changes" className="flex-1 space-y-4">
              <div className="space-y-2">
                <Label>Commit Message</Label>
                <Textarea
                  placeholder="Enter commit message..."
                  value={commitMessage}
                  onChange={(e) => setCommitMessage(e.target.value)}
                  className="min-h-[80px]"
                />
                <Button 
                  onClick={handleCommit}
                  disabled={!commitMessage.trim() || stagedFiles.length === 0}
                  className="w-full"
                >
                  <GitCommit className="mr-2 h-4 w-4" />
                  Commit Changes
                </Button>
              </div>

              <div className="space-y-3">
                <div>
                  <h4 className="text-sm font-medium mb-2">
                    Staged Changes ({stagedFiles.length})
                  </h4>
                  <ScrollArea className="h-[150px]">
                    <div className="space-y-2">
                      {stagedFiles.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-2 rounded border hover:bg-accent"
                        >
                          <div className="flex items-center gap-2">
                            <span className={getStatusColor(file.status)}>
                              {getStatusIcon(file.status)}
                            </span>
                            <span className="text-sm">{file.path}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-green-500">+{file.additions}</span>
                            <span className="text-xs text-red-500">-{file.deletions}</span>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0"
                              onClick={() => handleUnstageFile(file)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>

                <div>
                  <h4 className="text-sm font-medium mb-2">
                    Unstaged Changes ({unstagedFiles.length})
                  </h4>
                  <ScrollArea className="h-[150px]">
                    <div className="space-y-2">
                      {unstagedFiles.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-2 rounded border hover:bg-accent"
                        >
                          <div className="flex items-center gap-2">
                            <span className={getStatusColor(file.status)}>
                              {getStatusIcon(file.status)}
                            </span>
                            <span className="text-sm">{file.path}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-green-500">+{file.additions}</span>
                            <span className="text-xs text-red-500">-{file.deletions}</span>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0"
                              onClick={() => handleStageFile(file)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              </div>
            </TabsContent>

            {/* Commits Tab */}
            <TabsContent value="commits" className="flex-1">
              <ScrollArea className="h-[400px]">
                <div className="space-y-3">
                  {commits.map((commit) => (
                    <Card
                      key={commit.id}
                      className="cursor-pointer hover:bg-accent transition-colors"
                      onClick={() => setSelectedCommit(commit)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <GitCommit className="h-4 w-4 text-muted-foreground" />
                              <span className="font-mono text-xs text-muted-foreground">
                                {commit.id}
                              </span>
                            </div>
                            <p className="text-sm font-medium mb-2">{commit.message}</p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <User className="h-3 w-3" />
                                {commit.author}
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatDate(commit.date)}
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-green-500">+{commit.additions}</span>
                                <span className="text-red-500">-{commit.deletions}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            {/* Branches Tab */}
            <TabsContent value="branches" className="flex-1 space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-sm font-medium">Branches ({branches.length})</h4>
                <Dialog open={showCreateBranch} onOpenChange={setShowCreateBranch}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="mr-2 h-4 w-4" />
                      New Branch
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create New Branch</DialogTitle>
                      <DialogDescription>
                        Create a new branch from {currentBranch}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>Branch Name</Label>
                        <Input
                          placeholder="feature/new-feature"
                          value={newBranchName}
                          onChange={(e) => setNewBranchName(e.target.value)}
                        />
                      </div>
                      <Button onClick={handleCreateBranch} className="w-full">
                        Create Branch
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <ScrollArea className="h-[300px]">
                <div className="space-y-2">
                  {branches.map((branch) => (
                    <Card
                      key={branch.name}
                      className={`cursor-pointer transition-colors ${
                        branch.isActive ? 'border-primary' : 'hover:bg-accent'
                      }`}
                    >
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <GitBranch className="h-4 w-4" />
                            <span className="text-sm font-medium">{branch.name}</span>
                            {branch.isActive && (
                              <Badge variant="default" className="text-xs">Active</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-3">
                            {branch.ahead > 0 && (
                              <div className="flex items-center gap-1 text-xs text-green-500">
                                <ArrowUp className="h-3 w-3" />
                                {branch.ahead}
                              </div>
                            )}
                            {branch.behind > 0 && (
                              <div className="flex items-center gap-1 text-xs text-red-500">
                                <ArrowDown className="h-3 w-3" />
                                {branch.behind}
                              </div>
                            )}
                            {!branch.isActive && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleCheckout(branch.name)}
                              >
                                Checkout
                              </Button>
                            )}
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground mt-2">
                          Last commit: {formatDate(branch.lastCommit)}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>

              <div className="flex gap-2">
                <Dialog open={showMerge} onOpenChange={setShowMerge}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="flex-1">
                      <GitMerge className="mr-2 h-4 w-4" />
                      Merge Branch
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Merge Branch</DialogTitle>
                      <DialogDescription>
                        Merge another branch into {currentBranch}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>Select Branch to Merge</Label>
                        <Select value={mergeBranch} onValueChange={setMergeBranch}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose a branch" />
                          </SelectTrigger>
                          <SelectContent>
                            {branches
                              .filter(b => !b.isActive)
                              .map(branch => (
                                <SelectItem key={branch.name} value={branch.name}>
                                  {branch.name}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Button onClick={handleMerge} className="w-full">
                        Merge Branch
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
                <Button variant="outline" className="flex-1">
                  <GitPullRequest className="mr-2 h-4 w-4" />
                  Pull Request
                </Button>
              </div>
            </TabsContent>

            {/* History Tab */}
            <TabsContent value="history" className="flex-1">
              <ScrollArea className="h-[400px]">
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
                  <div className="space-y-6">
                    {commits.map((commit, index) => (
                      <div key={commit.id} className="relative flex items-start gap-4">
                        <div className="absolute left-2.5 h-3 w-3 rounded-full bg-primary border-2 border-background" />
                        <div className="ml-8 flex-1">
                          <Card>
                            <CardContent className="p-4">
                              <div className="flex items-center gap-2 mb-2">
                                <Avatar className="h-6 w-6">
                                  <AvatarFallback className="text-xs">
                                    {commit.author.split(' ').map(n => n[0]).join('')}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="text-sm font-medium">{commit.author}</span>
                                <span className="text-xs text-muted-foreground">
                                  {formatDate(commit.date)}
                                </span>
                              </div>
                              <p className="text-sm mb-2">{commit.message}</p>
                              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <div className="flex items-center gap-1">
                                  <Hash className="h-3 w-3" />
                                  <span className="font-mono">{commit.id}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <FileText className="h-3 w-3" />
                                  {commit.files} files
                                </div>
                                <div className="flex items-center gap-1">
                                  <span className="text-green-500">+{commit.additions}</span>
                                  <span className="text-red-500">-{commit.deletions}</span>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}