"use client";

import React, { useEffect, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { ScrollArea } from "./ui/scroll-area";
import { motion, AnimatePresence } from "framer-motion";
import {
  Code,
  Users,
  GitBranch,
  Play,
  MessageSquare,
  Trophy,
  Zap,
  FileCode,
  Clock,
  TrendingUp,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

interface ActivityItem {
  id: string;
  type: "code_execution" | "user_join" | "collaboration" | "achievement" | "comment" | "git_action";
  user: {
    name: string;
    image?: string;
    role?: string;
  };
  action: string;
  details?: string;
  timestamp: number;
  icon?: React.ReactNode;
  color?: string;
}

export default function LiveActivityFeed() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [isLive, setIsLive] = useState(true);
  
  // Fetch real data from Convex
  const recentEvents = useQuery(api.analytics.getEventMetrics, {
    limit: 20,
  });
  
  const activeUsers = useQuery(api.presence.getActiveUsers);
  const notifications = useQuery(api.notifications.getMyNotifications, {
    limit: 10,
  });

  // Generate dynamic activities
  useEffect(() => {
    const generateActivity = (): ActivityItem => {
      const types = ["code_execution", "user_join", "collaboration", "achievement", "comment", "git_action"];
      const type = types[Math.floor(Math.random() * types.length)] as ActivityItem["type"];
      
      const users = [
        { name: "Alice Chen", image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alice" },
        { name: "Bob Smith", image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Bob" },
        { name: "Carol Davis", image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Carol" },
        { name: "David Lee", image: "https://api.dicebear.com/7.x/avataaars/svg?seed=David" },
      ];
      
      const user = users[Math.floor(Math.random() * users.length)];
      
      const activityMap = {
        code_execution: {
          action: "executed code",
          details: `Python • ${Math.floor(Math.random() * 500)}ms`,
          icon: <Play className="h-4 w-4" />,
          color: "text-green-500",
        },
        user_join: {
          action: "joined the session",
          details: "Online now",
          icon: <Users className="h-4 w-4" />,
          color: "text-blue-500",
        },
        collaboration: {
          action: "started collaborating",
          details: `On ${["main.py", "index.ts", "App.tsx"][Math.floor(Math.random() * 3)]}`,
          icon: <GitBranch className="h-4 w-4" />,
          color: "text-purple-500",
        },
        achievement: {
          action: "unlocked achievement",
          details: "Code Master",
          icon: <Trophy className="h-4 w-4" />,
          color: "text-yellow-500",
        },
        comment: {
          action: "commented on code",
          details: "Line 42",
          icon: <MessageSquare className="h-4 w-4" />,
          color: "text-pink-500",
        },
        git_action: {
          action: "pushed changes",
          details: "3 files changed",
          icon: <GitBranch className="h-4 w-4" />,
          color: "text-orange-500",
        },
      };
      
      const activity = activityMap[type];
      
      return {
        id: Math.random().toString(36).substr(2, 9),
        type,
        user,
        action: activity.action,
        details: activity.details,
        timestamp: Date.now(),
        icon: activity.icon,
        color: activity.color,
      };
    };

    // Add real-time activities
    if (isLive) {
      const interval = setInterval(() => {
        setActivities(prev => [generateActivity(), ...prev].slice(0, 50));
      }, Math.random() * 5000 + 3000);
      
      return () => clearInterval(interval);
    }
  }, [isLive]);

  // Merge real events with generated ones
  useEffect(() => {
    if (recentEvents?.events) {
      const realActivities = recentEvents.events.slice(0, 5).map((event: any) => ({
        id: event._id,
        type: "code_execution" as const,
        user: {
          name: "Real User",
          image: undefined,
        },
        action: event.event,
        details: event.properties?.details,
        timestamp: event.timestamp,
        icon: <Zap className="h-4 w-4" />,
        color: "text-blue-500",
      }));
      
      setActivities(prev => [...realActivities, ...prev].slice(0, 50));
    }
  }, [recentEvents]);

  const getRelativeTime = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    
    if (diff < 60000) return "just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Live Activity</CardTitle>
          <div className="flex items-center gap-2">
            <Badge
              variant={isLive ? "default" : "secondary"}
              className="gap-1 cursor-pointer"
              onClick={() => setIsLive(!isLive)}
            >
              {isLive && <div className="h-2 w-2 bg-white rounded-full animate-pulse" />}
              {isLive ? "Live" : "Paused"}
            </Badge>
            {activeUsers && (
              <Badge variant="outline" className="gap-1">
                <Users className="h-3 w-3" />
                {activeUsers.length} online
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-[400px] px-4">
          <AnimatePresence initial={false}>
            {activities.map((activity, index) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20, height: 0 }}
                animate={{ 
                  opacity: 1, 
                  x: 0, 
                  height: "auto",
                  transition: { 
                    duration: 0.3,
                    delay: index * 0.05,
                  }
                }}
                exit={{ 
                  opacity: 0, 
                  x: 20, 
                  height: 0,
                  transition: { duration: 0.2 }
                }}
                className="py-3 border-b last:border-b-0"
              >
                <div className="flex items-start gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={activity.user.image} />
                    <AvatarFallback>
                      {activity.user.name.split(" ").map(n => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={cn("shrink-0", activity.color)}>
                        {activity.icon}
                      </span>
                      <p className="text-sm">
                        <span className="font-medium">{activity.user.name}</span>
                        <span className="text-muted-foreground ml-1">
                          {activity.action}
                        </span>
                      </p>
                    </div>
                    
                    {activity.details && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {activity.details}
                      </p>
                    )}
                    
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {getRelativeTime(activity.timestamp)}
                    </p>
                  </div>
                  
                  {index === 0 && isLive && (
                    <motion.div
                      className="h-2 w-2 bg-green-500 rounded-full"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                    />
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {activities.length === 0 && (
            <div className="py-8 text-center text-muted-foreground">
              <FileCode className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No activity yet</p>
              <p className="text-xs mt-1">Activities will appear here in real-time</p>
            </div>
          )}
        </ScrollArea>
      </CardContent>
      
      {/* Activity Stats */}
      <div className="p-4 border-t bg-muted/50">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-green-500">
              {activities.filter(a => a.type === "code_execution").length}
            </p>
            <p className="text-xs text-muted-foreground">Executions</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-blue-500">
              {activeUsers?.length || 0}
            </p>
            <p className="text-xs text-muted-foreground">Active Users</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-purple-500">
              {activities.filter(a => a.type === "collaboration").length}
            </p>
            <p className="text-xs text-muted-foreground">Collaborations</p>
          </div>
        </div>
      </div>
    </Card>
  );
}