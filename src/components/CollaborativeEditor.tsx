import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { UsersIcon, UserPlusIcon, WifiIcon, WifiOffIcon, MousePointerIcon, ShareIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Collaborator {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  color: string;
  cursor?: {
    line: number;
    column: number;
  };
  selection?: {
    startLine: number;
    startColumn: number;
    endLine: number;
    endColumn: number;
  };
  role: 'owner' | 'editor' | 'viewer';
  status: 'online' | 'idle' | 'offline';
  lastActivity?: Date;
}

interface CollaborativeEditorProps {
  sessionId: string;
  currentUser: Collaborator;
  collaborators: Collaborator[];
  isConnected: boolean;
  onInvite?: () => void;
  onShareLink?: () => void;
  onUserClick?: (user: Collaborator) => void;
  onFollowUser?: (userId: string) => void;
  followingUserId?: string | null;
}

// Cursor colors available for collaborators
// const CURSOR_COLORS = [
//   '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
//   '#DDA0DD', '#98D8C8', '#FFD93D', '#6BCB77', '#FF6B9D',
// ];

export default function CollaborativeEditor({
  sessionId,
  currentUser,
  collaborators,
  isConnected,
  onInvite,
  onShareLink,
  onUserClick,
  onFollowUser,
  followingUserId,
}: CollaborativeEditorProps) {
  const [showCollaborators, setShowCollaborators] = useState(true);
  const [hoveredUser, setHoveredUser] = useState<string | null>(null);

  const getRoleIcon = (role: Collaborator['role']) => {
    switch (role) {
      case 'owner':
        return '👑';
      case 'editor':
        return '✏️';
      case 'viewer':
        return '👁️';
    }
  };

  const getStatusColor = (status: Collaborator['status']) => {
    switch (status) {
      case 'online':
        return 'bg-green-500';
      case 'idle':
        return 'bg-yellow-500';
      case 'offline':
        return 'bg-gray-400';
    }
  };

  const formatLastActivity = (date?: Date) => {
    if (!date) return 'Never';
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Connection Status Bar */}
      <Card className="border-none shadow-sm">
        <CardContent className="p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={cn(
                "flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium",
                isConnected ? "bg-green-500/10 text-green-600" : "bg-red-500/10 text-red-600"
              )}>
                {isConnected ? (
                  <>
                    <WifiIcon className="h-3 w-3" />
                    Connected
                  </>
                ) : (
                  <>
                    <WifiOffIcon className="h-3 w-3" />
                    Disconnected
                  </>
                )}
              </div>
              <Badge variant="outline" className="text-xs">
                Session: {sessionId.slice(0, 8)}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {collaborators.length} {collaborators.length === 1 ? 'user' : 'users'} online
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={onShareLink}
                className="gap-2"
              >
                <ShareIcon className="h-3 w-3" />
                Share Link
              </Button>
              <Button
                size="sm"
                onClick={onInvite}
                className="gap-2"
              >
                <UserPlusIcon className="h-3 w-3" />
                Invite
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Collaborators Panel */}
      <Card className="h-fit">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <UsersIcon className="h-4 w-4" />
              Collaborators
            </CardTitle>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowCollaborators(!showCollaborators)}
            >
              {showCollaborators ? 'Hide' : 'Show'}
            </Button>
          </div>
        </CardHeader>
        
        {showCollaborators && (
          <CardContent className="pt-0">
            <ScrollArea className="h-[300px]">
              <div className="space-y-2">
                {/* Current User */}
                <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Avatar className="h-8 w-8 border-2" style={{ borderColor: currentUser.color }}>
                          <AvatarImage src={currentUser.avatar} />
                          <AvatarFallback>
                            {currentUser.name.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className={cn(
                          "absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-background",
                          getStatusColor('online')
                        )} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{currentUser.name} (You)</span>
                          <span className="text-xs">{getRoleIcon(currentUser.role)}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">{currentUser.email}</p>
                      </div>
                    </div>
                  </div>
                  {currentUser.cursor && (
                    <div className="mt-2 text-xs text-muted-foreground">
                      Line {currentUser.cursor.line}, Col {currentUser.cursor.column}
                    </div>
                  )}
                </div>

                {/* Other Collaborators */}
                {collaborators.map(user => (
                  <div
                    key={user.id}
                    className={cn(
                      "p-3 rounded-lg border transition-all cursor-pointer",
                      hoveredUser === user.id && "bg-muted/50",
                      followingUserId === user.id && "border-primary bg-primary/5"
                    )}
                    onMouseEnter={() => setHoveredUser(user.id)}
                    onMouseLeave={() => setHoveredUser(null)}
                    onClick={() => onUserClick?.(user)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <Avatar className="h-8 w-8 border-2" style={{ borderColor: user.color }}>
                            <AvatarImage src={user.avatar} />
                            <AvatarFallback>
                              {user.name.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className={cn(
                            "absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-background",
                            getStatusColor(user.status)
                          )} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{user.name}</span>
                            <span className="text-xs">{getRoleIcon(user.role)}</span>
                            {followingUserId === user.id && (
                              <Badge className="text-xs py-0 h-4">Following</Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                      
                      {hoveredUser === user.id && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 w-7 p-0"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onFollowUser?.(user.id);
                                }}
                              >
                                <MousePointerIcon className="h-3 w-3" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Follow cursor</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </div>
                    
                    <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                      {user.cursor && (
                        <span>Line {user.cursor.line}, Col {user.cursor.column}</span>
                      )}
                      <span>{formatLastActivity(user.lastActivity)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        )}
      </Card>

      {/* Active Cursors Indicator */}
      {collaborators.filter(u => u.status === 'online').length > 0 && (
        <Card className="border-none shadow-sm">
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Active cursors:</span>
              <div className="flex -space-x-2">
                {collaborators
                  .filter(u => u.status === 'online')
                  .slice(0, 5)
                  .map(user => (
                    <TooltipProvider key={user.id}>
                      <Tooltip>
                        <TooltipTrigger>
                          <div
                            className="h-6 w-6 rounded-full border-2 border-background flex items-center justify-center text-xs font-medium text-white"
                            style={{ backgroundColor: user.color }}
                          >
                            {user.name[0].toUpperCase()}
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{user.name}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  ))}
                {collaborators.filter(u => u.status === 'online').length > 5 && (
                  <div className="h-6 w-6 rounded-full bg-muted border-2 border-background flex items-center justify-center text-xs font-medium">
                    +{collaborators.filter(u => u.status === 'online').length - 5}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Cursor component to be rendered in the editor
export function CollaboratorCursor({ 
  user, 
  position 
}: { 
  user: Collaborator; 
  position: { top: number; left: number } 
}) {
  return (
    <div
      className="absolute pointer-events-none z-50 transition-all duration-100"
      style={{
        top: position.top,
        left: position.left,
      }}
    >
      <div
        className="w-0.5 h-5"
        style={{ backgroundColor: user.color }}
      />
      <div
        className="px-1.5 py-0.5 rounded text-xs text-white font-medium whitespace-nowrap"
        style={{ backgroundColor: user.color }}
      >
        {user.name}
      </div>
    </div>
  );
}

// Selection highlight component
export function CollaboratorSelection({
  user,
  bounds,
}: {
  user: Collaborator;
  bounds: { top: number; left: number; width: number; height: number };
}) {
  return (
    <div
      className="absolute pointer-events-none"
      style={{
        top: bounds.top,
        left: bounds.left,
        width: bounds.width,
        height: bounds.height,
        backgroundColor: user.color,
        opacity: 0.2,
      }}
    />
  );
}