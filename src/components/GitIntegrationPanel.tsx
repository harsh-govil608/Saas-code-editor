"use client";

import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
  FilePlus,
  FileMinus,
  FileEdit,
  ChevronRight,
  ChevronDown,
  RefreshCw,
  Upload,
  Download,
  History,
  Users,
  AlertCircle,
  CheckCircle,
  XCircle,
  GitFork
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface GitChange {
  file: string;
  status: 'added' | 'modified' | 'deleted' | 'renamed';
  additions: number;
  deletions: number;
  staged: boolean;
}

interface GitCommit {
  id: string;
  message: string;
  author: string;
  timestamp: string;
  hash: string;
  branch: string;
}

interface GitBranch {
  name: string;
  current: boolean;
  remote: boolean;
  ahead: number;
  behind: number;
  lastCommit: string;
}

interface PullRequest {
  id: number;
  title: string;
  author: string;
  status: 'open' | 'closed' | 'merged';
  branch: string;
  created: string;
  reviewers: string[];
  comments: number;
}

export default function GitIntegrationPanel() {
  const [activeTab, setActiveTab] = useState('changes');
  const [commitMessage, setCommitMessage] = useState('');
  const [currentBranch, setCurrentBranch] = useState('main');
  const [expandedDiffs, setExpandedDiffs] = useState<Set<string>>(new Set());

  const [changes, setChanges] = useState<GitChange[]>([
    { file: 'src/components/FileExplorer.tsx', status: 'modified', additions: 45, deletions: 12, staged: true },
    { file: 'src/components/AICodeCompletion.tsx', status: 'added', additions: 385, deletions: 0, staged: true },
    { file: 'src/styles/globals.css', status: 'modified', additions: 23, deletions: 5, staged: false },
    { file: 'README.md', status: 'modified', additions: 15, deletions: 3, staged: false },
    { file: 'package.json', status: 'modified', additions: 3, deletions: 1, staged: false }
  ]);

  const commits: GitCommit[] = [
    {
      id: '1',
      message: 'feat: Add AI code completion component',
      author: 'John Doe',
      timestamp: '2 hours ago',
      hash: 'abc1234',
      branch: 'main'
    },
    {
      id: '2',
      message: 'fix: Resolve cursor position issue in collaborative editing',
      author: 'Jane Smith',
      timestamp: '5 hours ago',
      hash: 'def5678',
      branch: 'main'
    },
    {
      id: '3',
      message: 'refactor: Optimize file explorer performance',
      author: 'Bob Johnson',
      timestamp: '1 day ago',
      hash: 'ghi9012',
      branch: 'main'
    }
  ];

  const branches: GitBranch[] = [
    { name: 'main', current: true, remote: true, ahead: 0, behind: 0, lastCommit: '2 hours ago' },
    { name: 'feature/ai-completion', current: false, remote: true, ahead: 3, behind: 1, lastCommit: '1 hour ago' },
    { name: 'fix/terminal-integration', current: false, remote: true, ahead: 1, behind: 0, lastCommit: '3 hours ago' },
    { name: 'dev', current: false, remote: true, ahead: 5, behind: 2, lastCommit: '1 day ago' }
  ];

  const pullRequests: PullRequest[] = [
    {
      id: 42,
      title: 'Add plugin system architecture',
      author: 'Alice Cooper',
      status: 'open',
      branch: 'feature/plugin-system',
      created: '3 hours ago',
      reviewers: ['Bob Johnson', 'Jane Smith'],
      comments: 5
    },
    {
      id: 41,
      title: 'Implement terminal integration',
      author: 'Bob Johnson',
      status: 'open',
      branch: 'feature/terminal',
      created: '1 day ago',
      reviewers: ['John Doe'],
      comments: 12
    }
  ];

  const getStatusIcon = (status: GitChange['status']) => {
    switch (status) {
      case 'added': return <FilePlus className="h-4 w-4 text-green-500" />;
      case 'modified': return <FileEdit className="h-4 w-4 text-yellow-500" />;
      case 'deleted': return <FileMinus className="h-4 w-4 text-red-500" />;
      case 'renamed': return <FileText className="h-4 w-4 text-blue-500" />;
    }
  };

  const handleStageChange = (file: string) => {
    setChanges(prev => prev.map(change => 
      change.file === file ? { ...change, staged: !change.staged } : change
    ));
    toast.success(`File ${changes.find(c => c.file === file)?.staged ? 'unstaged' : 'staged'}`);
  };

  const handleCommit = () => {
    if (!commitMessage.trim()) {
      toast.error('Please enter a commit message');
      return;
    }
    toast.success(`Committed: ${commitMessage}`);
    setCommitMessage('');
    setChanges(prev => prev.filter(c => !c.staged));
  };

  const handlePush = () => {
    toast.success('Pushed changes to remote repository');
  };

  const handlePull = () => {
    toast.success('Pulled latest changes from remote');
  };

  const handleCreateBranch = () => {
    const branchName = prompt('Enter branch name:');
    if (branchName) {
      toast.success(`Created branch: ${branchName}`);
    }
  };

  const handleSwitchBranch = (branchName: string) => {
    setCurrentBranch(branchName);
    toast.success(`Switched to branch: ${branchName}`);
  };

  const toggleDiff = (file: string) => {
    setExpandedDiffs(prev => {
      const next = new Set(prev);
      if (next.has(file)) {
        next.delete(file);
      } else {
        next.add(file);
      }
      return next;
    });
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <GitBranch className="h-5 w-5" />
            <span className="font-semibold">Git Integration</span>
            <Badge variant="outline">{currentBranch}</Badge>
          </div>
          <div className="flex gap-1">
            <Button size="sm" variant="ghost" onClick={handlePull}>
              <Download className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="ghost" onClick={handlePush}>
              <Upload className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="ghost">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="mx-4 mt-2">
          <TabsTrigger value="changes" className="flex-1">
            Changes
            {changes.length > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 px-1">
                {changes.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="commits" className="flex-1">
            History
          </TabsTrigger>
          <TabsTrigger value="branches" className="flex-1">
            Branches
          </TabsTrigger>
          <TabsTrigger value="pr" className="flex-1">
            PRs
            {pullRequests.filter(pr => pr.status === 'open').length > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 px-1">
                {pullRequests.filter(pr => pr.status === 'open').length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Changes Tab */}
        <TabsContent value="changes" className="flex-1 flex flex-col px-4 pb-4">
          <ScrollArea className="flex-1">
            <div className="space-y-2">
              {/* Staged Changes */}
              {changes.filter(c => c.staged).length > 0 && (
                <>
                  <div className="text-xs font-medium text-muted-foreground mb-2">
                    Staged Changes ({changes.filter(c => c.staged).length})
                  </div>
                  {changes.filter(c => c.staged).map(change => (
                    <div key={change.file} className="border rounded p-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(change.status)}
                          <span className="text-sm font-mono">{change.file}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-green-500">+{change.additions}</span>
                          <span className="text-xs text-red-500">-{change.deletions}</span>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0"
                            onClick={() => handleStageChange(change.file)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0"
                            onClick={() => toggleDiff(change.file)}
                          >
                            {expandedDiffs.has(change.file) ? 
                              <ChevronDown className="h-3 w-3" /> : 
                              <ChevronRight className="h-3 w-3" />
                            }
                          </Button>
                        </div>
                      </div>
                      {expandedDiffs.has(change.file) && (
                        <div className="mt-2 p-2 bg-secondary rounded text-xs font-mono">
                          <div className="text-green-500">+ Added lines here...</div>
                          <div className="text-red-500">- Removed lines here...</div>
                        </div>
                      )}
                    </div>
                  ))}
                </>
              )}

              {/* Unstaged Changes */}
              {changes.filter(c => !c.staged).length > 0 && (
                <>
                  <div className="text-xs font-medium text-muted-foreground mb-2 mt-4">
                    Changes ({changes.filter(c => !c.staged).length})
                  </div>
                  {changes.filter(c => !c.staged).map(change => (
                    <div key={change.file} className="border rounded p-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(change.status)}
                          <span className="text-sm font-mono">{change.file}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-green-500">+{change.additions}</span>
                          <span className="text-xs text-red-500">-{change.deletions}</span>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0"
                            onClick={() => handleStageChange(change.file)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0"
                            onClick={() => toggleDiff(change.file)}
                          >
                            {expandedDiffs.has(change.file) ? 
                              <ChevronDown className="h-3 w-3" /> : 
                              <ChevronRight className="h-3 w-3" />
                            }
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </ScrollArea>

          {/* Commit Section */}
          <div className="mt-3 pt-3 border-t">
            <Input
              placeholder="Commit message..."
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              className="mb-2"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                  handleCommit();
                }
              }}
            />
            <div className="flex gap-2">
              <Button 
                className="flex-1" 
                onClick={handleCommit}
                disabled={!commitMessage || changes.filter(c => c.staged).length === 0}
              >
                <GitCommit className="mr-2 h-4 w-4" />
                Commit
              </Button>
              <Button variant="outline" onClick={() => handleCommit()}>
                Commit & Push
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="commits" className="flex-1 px-4 pb-4">
          <ScrollArea className="h-full">
            <div className="space-y-2">
              {commits.map(commit => (
                <div key={commit.id} className="border rounded p-3">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <GitCommit className="h-4 w-4 text-muted-foreground" />
                      <span className="font-mono text-xs text-muted-foreground">
                        {commit.hash}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">{commit.timestamp}</span>
                  </div>
                  <p className="text-sm font-medium mb-1">{commit.message}</p>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-5 w-5">
                      <AvatarFallback className="text-xs">
                        {commit.author.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground">{commit.author}</span>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Branches Tab */}
        <TabsContent value="branches" className="flex-1 px-4 pb-4">
          <div className="mb-3">
            <Button size="sm" onClick={handleCreateBranch} className="w-full">
              <Plus className="mr-2 h-4 w-4" />
              New Branch
            </Button>
          </div>
          <ScrollArea className="h-full">
            <div className="space-y-2">
              {branches.map(branch => (
                <div 
                  key={branch.name} 
                  className={`border rounded p-3 cursor-pointer hover:bg-accent ${
                    branch.current ? 'border-primary' : ''
                  }`}
                  onClick={() => handleSwitchBranch(branch.name)}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <GitBranch className="h-4 w-4" />
                      <span className="font-medium text-sm">{branch.name}</span>
                      {branch.current && (
                        <Badge variant="default" className="text-xs">Current</Badge>
                      )}
                    </div>
                    {branch.remote && (
                      <div className="flex items-center gap-2 text-xs">
                        {branch.ahead > 0 && (
                          <span className="text-green-500">↑{branch.ahead}</span>
                        )}
                        {branch.behind > 0 && (
                          <span className="text-red-500">↓{branch.behind}</span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Last commit: {branch.lastCommit}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Pull Requests Tab */}
        <TabsContent value="pr" className="flex-1 px-4 pb-4">
          <div className="mb-3">
            <Button size="sm" className="w-full">
              <GitPullRequest className="mr-2 h-4 w-4" />
              New Pull Request
            </Button>
          </div>
          <ScrollArea className="h-full">
            <div className="space-y-2">
              {pullRequests.map(pr => (
                <div key={pr.id} className="border rounded p-3">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <GitPullRequest className={`h-4 w-4 ${
                        pr.status === 'open' ? 'text-green-500' : 
                        pr.status === 'merged' ? 'text-purple-500' : 'text-red-500'
                      }`} />
                      <span className="font-medium text-sm">#{pr.id}</span>
                    </div>
                    <Badge variant={
                      pr.status === 'open' ? 'default' : 
                      pr.status === 'merged' ? 'secondary' : 'destructive'
                    } className="text-xs">
                      {pr.status}
                    </Badge>
                  </div>
                  <p className="text-sm mb-2">{pr.title}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{pr.branch} → main</span>
                    <span>{pr.comments} comments</span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <Avatar className="h-5 w-5">
                      <AvatarFallback className="text-xs">
                        {pr.author.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground">{pr.author}</span>
                    <span className="text-xs text-muted-foreground">• {pr.created}</span>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}