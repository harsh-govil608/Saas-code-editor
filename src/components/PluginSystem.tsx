"use client";

import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { 
  Puzzle, 
  Download, 
  Upload,
  Settings,
  Star,
  TrendingUp,
  Check,
  X,
  Search,
  Filter,
  Code,
  Zap,
  Shield,
  RefreshCw,
  AlertCircle,
  Info,
  ChevronRight,
  ExternalLink,
  Package,
  Loader2
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Plugin {
  id: string;
  name: string;
  description: string;
  version: string;
  author: string;
  category: 'theme' | 'language' | 'tool' | 'integration' | 'ai' | 'productivity';
  rating: number;
  downloads: number;
  installed: boolean;
  enabled: boolean;
  size: string;
  lastUpdated: string;
  permissions: string[];
  icon?: string;
  featured?: boolean;
}

interface PluginSystemProps {
  onPluginToggle?: (pluginId: string, enabled: boolean) => void;
  onPluginInstall?: (plugin: Plugin) => void;
}

export default function PluginSystem({ onPluginToggle, onPluginInstall }: PluginSystemProps) {
  const [plugins, setPlugins] = useState<Plugin[]>([
    {
      id: 'prettier',
      name: 'Prettier Code Formatter',
      description: 'Opinionated code formatter supporting multiple languages',
      version: '3.0.0',
      author: 'Prettier Team',
      category: 'tool',
      rating: 4.8,
      downloads: 1250000,
      installed: true,
      enabled: true,
      size: '2.3 MB',
      lastUpdated: '2 days ago',
      permissions: ['file-read', 'file-write'],
      featured: true
    },
    {
      id: 'eslint',
      name: 'ESLint',
      description: 'Find and fix problems in your JavaScript code',
      version: '8.45.0',
      author: 'ESLint Team',
      category: 'tool',
      rating: 4.7,
      downloads: 980000,
      installed: true,
      enabled: true,
      size: '1.8 MB',
      lastUpdated: '1 week ago',
      permissions: ['file-read', 'file-write', 'terminal']
    },
    {
      id: 'github-copilot',
      name: 'GitHub Copilot',
      description: 'AI pair programmer that helps you write code faster',
      version: '1.120.0',
      author: 'GitHub',
      category: 'ai',
      rating: 4.6,
      downloads: 750000,
      installed: false,
      enabled: false,
      size: '12.5 MB',
      lastUpdated: '3 days ago',
      permissions: ['network', 'file-read', 'ai-inference'],
      featured: true
    },
    {
      id: 'dracula-theme',
      name: 'Dracula Theme',
      description: 'Dark theme for code editors',
      version: '2.24.0',
      author: 'Dracula Theme',
      category: 'theme',
      rating: 4.9,
      downloads: 520000,
      installed: false,
      enabled: false,
      size: '145 KB',
      lastUpdated: '2 weeks ago',
      permissions: ['theme']
    },
    {
      id: 'python-support',
      name: 'Python Language Support',
      description: 'IntelliSense, linting, debugging, and more for Python',
      version: '2024.1.0',
      author: 'Microsoft',
      category: 'language',
      rating: 4.8,
      downloads: 1100000,
      installed: false,
      enabled: false,
      size: '45.2 MB',
      lastUpdated: '5 days ago',
      permissions: ['file-read', 'terminal', 'debug'],
      featured: true
    },
    {
      id: 'docker-integration',
      name: 'Docker Integration',
      description: 'Build, manage, and deploy containerized applications',
      version: '1.25.0',
      author: 'Docker Inc',
      category: 'integration',
      rating: 4.5,
      downloads: 420000,
      installed: false,
      enabled: false,
      size: '8.7 MB',
      lastUpdated: '1 week ago',
      permissions: ['terminal', 'network', 'system']
    },
    {
      id: 'todo-tree',
      name: 'Todo Tree',
      description: 'Show TODO, FIXME, etc. comments in a tree view',
      version: '0.0.225',
      author: 'Gruntfuggly',
      category: 'productivity',
      rating: 4.7,
      downloads: 380000,
      installed: true,
      enabled: false,
      size: '890 KB',
      lastUpdated: '1 month ago',
      permissions: ['file-read']
    },
    {
      id: 'live-server',
      name: 'Live Server',
      description: 'Launch a development local server with live reload',
      version: '5.7.9',
      author: 'Ritwick Dey',
      category: 'tool',
      rating: 4.6,
      downloads: 890000,
      installed: false,
      enabled: false,
      size: '3.2 MB',
      lastUpdated: '3 weeks ago',
      permissions: ['network', 'file-read', 'terminal']
    }
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeTab, setActiveTab] = useState('marketplace');
  const [installingPlugins, setInstallingPlugins] = useState<Set<string>>(new Set());

  const categories = [
    { id: 'all', name: 'All', icon: <Package className="h-4 w-4" /> },
    { id: 'theme', name: 'Themes', icon: <Code className="h-4 w-4" /> },
    { id: 'language', name: 'Languages', icon: <Code className="h-4 w-4" /> },
    { id: 'tool', name: 'Tools', icon: <Zap className="h-4 w-4" /> },
    { id: 'integration', name: 'Integrations', icon: <RefreshCw className="h-4 w-4" /> },
    { id: 'ai', name: 'AI', icon: <Zap className="h-4 w-4" /> },
    { id: 'productivity', name: 'Productivity', icon: <TrendingUp className="h-4 w-4" /> }
  ];

  const filteredPlugins = plugins.filter(plugin => {
    const matchesSearch = plugin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          plugin.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || plugin.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const installedPlugins = plugins.filter(p => p.installed);
  const featuredPlugins = plugins.filter(p => p.featured);

  const handleInstall = async (plugin: Plugin) => {
    setInstallingPlugins(prev => new Set(prev).add(plugin.id));
    
    // Simulate installation
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setPlugins(prev => prev.map(p => 
      p.id === plugin.id ? { ...p, installed: true, enabled: true } : p
    ));
    
    setInstallingPlugins(prev => {
      const next = new Set(prev);
      next.delete(plugin.id);
      return next;
    });
    
    toast.success(`${plugin.name} installed successfully`);
    
    if (onPluginInstall) {
      onPluginInstall(plugin);
    }
  };

  const handleUninstall = (pluginId: string) => {
    const plugin = plugins.find(p => p.id === pluginId);
    setPlugins(prev => prev.map(p => 
      p.id === pluginId ? { ...p, installed: false, enabled: false } : p
    ));
    toast.success(`${plugin?.name} uninstalled`);
  };

  const handleToggle = (pluginId: string) => {
    const plugin = plugins.find(p => p.id === pluginId);
    const newEnabled = !plugin?.enabled;
    
    setPlugins(prev => prev.map(p => 
      p.id === pluginId ? { ...p, enabled: newEnabled } : p
    ));
    
    toast.success(`${plugin?.name} ${newEnabled ? 'enabled' : 'disabled'}`);
    
    if (onPluginToggle) {
      onPluginToggle(pluginId, newEnabled);
    }
  };

  const renderPlugin = (plugin: Plugin) => (
    <Card key={plugin.id} className="p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-sm">{plugin.name}</h3>
            {plugin.featured && (
              <Badge variant="secondary" className="text-xs">
                <Star className="mr-1 h-3 w-3" />
                Featured
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground mb-2">{plugin.description}</p>
          
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              {plugin.rating}
            </span>
            <span>{plugin.downloads.toLocaleString()} downloads</span>
            <span>v{plugin.version}</span>
            <span>{plugin.size}</span>
          </div>
          
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline" className="text-xs">
              {plugin.category}
            </Badge>
            <span className="text-xs text-muted-foreground">by {plugin.author}</span>
            <span className="text-xs text-muted-foreground">• {plugin.lastUpdated}</span>
          </div>

          {plugin.permissions.length > 0 && (
            <div className="flex items-center gap-2 mt-2">
              <Shield className="h-3 w-3 text-muted-foreground" />
              <div className="flex gap-1">
                {plugin.permissions.map(perm => (
                  <Badge key={perm} variant="secondary" className="text-xs">
                    {perm}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2 ml-4">
          {plugin.installed ? (
            <>
              <Switch
                checked={plugin.enabled}
                onCheckedChange={() => handleToggle(plugin.id)}
              />
              <Button
                size="sm"
                variant="destructive"
                className="text-xs"
                onClick={() => handleUninstall(plugin.id)}
              >
                Uninstall
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              className="text-xs"
              onClick={() => handleInstall(plugin)}
              disabled={installingPlugins.has(plugin.id)}
            >
              {installingPlugins.has(plugin.id) ? (
                <>
                  <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                  Installing
                </>
              ) : (
                <>
                  <Download className="mr-1 h-3 w-3" />
                  Install
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b px-4 py-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Puzzle className="h-5 w-5" />
            <span className="font-semibold">Plugin System</span>
            <Badge variant="secondary">
              {installedPlugins.length} installed
            </Badge>
          </div>
          <Button size="sm" variant="outline">
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search plugins..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-8"
          />
        </div>
      </div>

      {/* Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="mx-4 mt-2">
          <TabsTrigger value="marketplace" className="flex-1">
            Marketplace
          </TabsTrigger>
          <TabsTrigger value="installed" className="flex-1">
            Installed
            {installedPlugins.length > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 px-1">
                {installedPlugins.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="updates" className="flex-1">
            Updates
          </TabsTrigger>
        </TabsList>

        {/* Marketplace Tab */}
        <TabsContent value="marketplace" className="flex-1 flex flex-col px-4 pb-4">
          {/* Category Filter */}
          <div className="flex gap-2 mb-3 overflow-x-auto">
            {categories.map(category => (
              <Button
                key={category.id}
                size="sm"
                variant={selectedCategory === category.id ? 'default' : 'outline'}
                className="text-xs"
                onClick={() => setSelectedCategory(category.id)}
              >
                {category.icon}
                <span className="ml-1">{category.name}</span>
              </Button>
            ))}
          </div>

          <ScrollArea className="flex-1">
            <div className="space-y-3">
              {/* Featured Section */}
              {selectedCategory === 'all' && featuredPlugins.length > 0 && (
                <>
                  <div className="text-sm font-medium mb-2">Featured Plugins</div>
                  {featuredPlugins.map(renderPlugin)}
                  <div className="text-sm font-medium mb-2 mt-4">All Plugins</div>
                </>
              )}

              {/* Plugins List */}
              {filteredPlugins.length > 0 ? (
                filteredPlugins.filter(p => !p.featured || selectedCategory !== 'all').map(renderPlugin)
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Puzzle className="h-12 w-12 mx-auto mb-3 opacity-20" />
                  <p className="text-sm">No plugins found</p>
                  <p className="text-xs mt-1">Try adjusting your search or filters</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Installed Tab */}
        <TabsContent value="installed" className="flex-1 px-4 pb-4">
          <ScrollArea className="h-full">
            <div className="space-y-3">
              {installedPlugins.length > 0 ? (
                installedPlugins.map(renderPlugin)
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Package className="h-12 w-12 mx-auto mb-3 opacity-20" />
                  <p className="text-sm">No plugins installed</p>
                  <p className="text-xs mt-1">Visit the marketplace to install plugins</p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-4"
                    onClick={() => setActiveTab('marketplace')}
                  >
                    Browse Marketplace
                  </Button>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Updates Tab */}
        <TabsContent value="updates" className="flex-1 px-4 pb-4">
          <div className="space-y-3">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-sm">Prettier Code Formatter</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    v2.8.0 → v3.0.0 • Breaking changes
                  </p>
                </div>
                <Button size="sm">Update</Button>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-sm">ESLint</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    v8.44.0 → v8.45.0 • Bug fixes
                  </p>
                </div>
                <Button size="sm">Update</Button>
              </div>
            </Card>

            <div className="pt-4">
              <Button className="w-full">
                <RefreshCw className="mr-2 h-4 w-4" />
                Update All Plugins
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}