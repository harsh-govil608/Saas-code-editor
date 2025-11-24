"use client";

import React, { useEffect, useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import { motion, AnimatePresence } from "framer-motion";
import { Circle, Users, Monitor, Smartphone, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";

interface ActiveUser {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: "candidate" | "interviewer";
  presence: {
    location: string;
    lastSeen: number;
    sessionId: string;
    deviceInfo?: {
      browser: string;
      os: string;
      device: string;
    };
  };
}

export default function RealtimePresence() {
  const pathname = usePathname();
  const [sessionId] = useState(() => Math.random().toString(36).substr(2, 9));
  
  const updatePresence = useMutation(api.presence.updatePresence);
  const setOffline = useMutation(api.presence.setUserOffline);
  
  const activeUsers = useQuery(api.presence.getActiveUsers, {
    location: pathname,
  });

  const allActiveUsers = useQuery(api.presence.getActiveUsers);

  useEffect(() => {
    const updateMyPresence = () => {
      updatePresence({
        location: pathname,
        sessionId,
      });
    };

    updateMyPresence();
    const interval = setInterval(updateMyPresence, 30000);

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        updateMyPresence();
      }
    };

    const handleBeforeUnload = () => {
      setOffline({ sessionId });
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      setOffline({ sessionId });
    };
  }, [pathname, sessionId]);

  const getDeviceIcon = (device?: string) => {
    if (!device) return <Globe className="h-3 w-3" />;
    switch (device.toLowerCase()) {
      case "desktop":
        return <Monitor className="h-3 w-3" />;
      case "mobile":
        return <Smartphone className="h-3 w-3" />;
      default:
        return <Globe className="h-3 w-3" />;
    }
  };

  const getStatusColor = (lastSeen: number) => {
    const now = Date.now();
    const diff = now - lastSeen;
    
    if (diff < 60000) return "bg-green-500";
    if (diff < 300000) return "bg-yellow-500"; 
    return "bg-gray-400";
  };

  const getRelativeTime = (timestamp: number) => {
    const now = Date.now();
    const diff = Math.floor((now - timestamp) / 1000);
    
    if (diff < 60) return "Active now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  if (!activeUsers || activeUsers.length === 0) {
    return null;
  }

  return (
    <TooltipProvider>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="relative">
            <AnimatePresence>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex -space-x-2"
              >
                {activeUsers.slice(0, 5).map((user: ActiveUser) => (
                  <Tooltip key={user._id}>
                    <TooltipTrigger asChild>
                      <div className="relative">
                        <Avatar className="h-8 w-8 border-2 border-background">
                          <AvatarImage src={user.image} />
                          <AvatarFallback>
                            {user.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <Circle
                          className={cn(
                            "absolute bottom-0 right-0 h-3 w-3",
                            getStatusColor(user.presence.lastSeen)
                          )}
                          fill="currentColor"
                        />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="space-y-1">
                        <div className="font-medium">{user.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {user.email}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {getRelativeTime(user.presence.lastSeen)}
                        </div>
                        {user.presence.deviceInfo && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            {getDeviceIcon(user.presence.deviceInfo.device)}
                            <span>
                              {user.presence.deviceInfo.browser} on{" "}
                              {user.presence.deviceInfo.os}
                            </span>
                          </div>
                        )}
                        <Badge
                          variant="outline"
                          className="text-xs"
                        >
                          {user.role}
                        </Badge>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                ))}
              </motion.div>
            </AnimatePresence>
            
            {activeUsers.length > 5 && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs border-2 border-background">
                    +{activeUsers.length - 5}
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="text-xs">
                    {activeUsers.length - 5} more users online
                  </div>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
          
          <div className="text-sm text-muted-foreground">
            {activeUsers.length} {activeUsers.length === 1 ? "user" : "users"} here
          </div>
        </div>

        {allActiveUsers && allActiveUsers.length > 0 && (
          <div className="flex items-center gap-2 ml-4 border-l pl-4">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {allActiveUsers.length} total online
            </span>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}