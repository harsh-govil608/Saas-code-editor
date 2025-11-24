"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import { motion, AnimatePresence } from "framer-motion";
import {
  Circle,
  ChevronDown,
  Zap,
  Clock,
  Moon,
  Coffee,
  Code,
  MessageSquare,
  Headphones,
  Video,
  UserX,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUser } from "@clerk/nextjs";

type UserStatus = "online" | "away" | "busy" | "offline" | "coding" | "meeting" | "break";

interface StatusConfig {
  label: string;
  color: string;
  icon: React.ReactNode;
  message: string;
  pulse?: boolean;
}

const statusConfigs: Record<UserStatus, StatusConfig> = {
  online: {
    label: "Online",
    color: "bg-green-500",
    icon: <Circle className="h-3 w-3" />,
    message: "Available",
    pulse: true,
  },
  away: {
    label: "Away",
    color: "bg-yellow-500",
    icon: <Clock className="h-3 w-3" />,
    message: "Be right back",
  },
  busy: {
    label: "Do Not Disturb",
    color: "bg-red-500",
    icon: <Moon className="h-3 w-3" />,
    message: "In focus mode",
  },
  offline: {
    label: "Offline",
    color: "bg-gray-400",
    icon: <UserX className="h-3 w-3" />,
    message: "Not available",
  },
  coding: {
    label: "Coding",
    color: "bg-purple-500",
    icon: <Code className="h-3 w-3" />,
    message: "Writing code",
    pulse: true,
  },
  meeting: {
    label: "In Meeting",
    color: "bg-blue-500",
    icon: <Video className="h-3 w-3" />,
    message: "In a video call",
    pulse: true,
  },
  break: {
    label: "On Break",
    color: "bg-orange-500",
    icon: <Coffee className="h-3 w-3" />,
    message: "Taking a break",
  },
};

export default function DynamicUserStatus() {
  const { user } = useUser();
  const [status, setStatus] = useState<UserStatus>("online");
  const [customMessage, setCustomMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showAnimation, setShowAnimation] = useState(false);
  const [activityScore, setActivityScore] = useState(75);

  // Simulated activity tracking
  useEffect(() => {
    const interval = setInterval(() => {
      setActivityScore(prev => {
        const change = (Math.random() - 0.5) * 10;
        return Math.max(0, Math.min(100, prev + change));
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Auto-detect status based on activity
  useEffect(() => {
    const detectActivity = () => {
      const hour = new Date().getHours();
      
      // Auto-set status based on time
      if (hour >= 22 || hour < 6) {
        setStatus("offline");
      } else if (hour >= 12 && hour < 13) {
        setStatus("break");
      } else if (activityScore > 80) {
        setStatus("coding");
      } else if (activityScore < 30) {
        setStatus("away");
      }
    };

    const interval = setInterval(detectActivity, 30000);
    return () => clearInterval(interval);
  }, [activityScore]);

  const handleStatusChange = (newStatus: UserStatus) => {
    setStatus(newStatus);
    setShowAnimation(true);
    setTimeout(() => setShowAnimation(false), 1000);
  };

  const handleTypingStart = () => {
    setIsTyping(true);
  };

  const handleTypingEnd = () => {
    setTimeout(() => setIsTyping(false), 1000);
  };

  const currentConfig = statusConfigs[status];

  return (
    <TooltipProvider>
      <div className="flex items-center gap-3">
        {/* User Avatar with Status */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative p-0 h-auto">
              <div className="relative">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={user?.imageUrl} />
                  <AvatarFallback>
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                
                {/* Status Indicator */}
                <motion.div
                  className={cn(
                    "absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-background flex items-center justify-center",
                    currentConfig.color
                  )}
                  animate={currentConfig.pulse ? {
                    scale: [1, 1.2, 1],
                  } : {}}
                  transition={{
                    repeat: Infinity,
                    duration: 2,
                  }}
                >
                  {isTyping && (
                    <motion.div
                      className="absolute inset-0 rounded-full bg-white/50"
                      animate={{ opacity: [0, 1, 0] }}
                      transition={{ repeat: Infinity, duration: 1 }}
                    />
                  )}
                </motion.div>

                {/* Activity Ring */}
                <svg
                  className="absolute inset-0 h-full w-full -rotate-90"
                  viewBox="0 0 40 40"
                >
                  <circle
                    cx="20"
                    cy="20"
                    r="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-gray-200 dark:text-gray-700"
                  />
                  <motion.circle
                    cx="20"
                    cy="20"
                    r="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    className="text-primary"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: activityScore / 100 }}
                    transition={{ duration: 0.5 }}
                    style={{
                      strokeDasharray: `${activityScore / 100 * 113} 113`,
                    }}
                  />
                </svg>
              </div>
              
              <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{user?.fullName}</p>
                <p className="text-xs leading-none text-muted-foreground">
                  {user?.primaryEmailAddress?.emailAddress}
                </p>
              </div>
            </DropdownMenuLabel>
            
            <DropdownMenuSeparator />
            
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Set Status
            </DropdownMenuLabel>
            
            {Object.entries(statusConfigs).map(([key, config]) => (
              <DropdownMenuItem
                key={key}
                onClick={() => handleStatusChange(key as UserStatus)}
                className={cn(
                  "cursor-pointer",
                  status === key && "bg-accent"
                )}
              >
                <div className="flex items-center gap-2 w-full">
                  <div className={cn("h-2 w-2 rounded-full", config.color)} />
                  <span className="flex-1">{config.label}</span>
                  {config.icon}
                </div>
              </DropdownMenuItem>
            ))}
            
            <DropdownMenuSeparator />
            
            <div className="p-2">
              <input
                type="text"
                placeholder="Set custom message..."
                className="w-full px-2 py-1 text-sm border rounded"
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                onFocus={handleTypingStart}
                onBlur={handleTypingEnd}
              />
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Status Display */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <motion.div
              className="flex items-center gap-1"
              animate={showAnimation ? { scale: [1, 1.1, 1] } : {}}
            >
              <Badge variant="outline" className="gap-1">
                <div className={cn("h-2 w-2 rounded-full", currentConfig.color)} />
                {currentConfig.label}
              </Badge>
            </motion.div>
            
            {activityScore > 70 && (
              <Tooltip>
                <TooltipTrigger>
                  <Badge variant="secondary" className="gap-1">
                    <Zap className="h-3 w-3 text-yellow-500" />
                    Active
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-xs">Activity: {activityScore.toFixed(0)}%</p>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
          
          <AnimatePresence mode="wait">
            <motion.p
              key={customMessage || currentConfig.message}
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              className="text-xs text-muted-foreground mt-1"
            >
              {customMessage || currentConfig.message}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Real-time Indicators */}
        <div className="flex items-center gap-2">
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0 }}
              className="flex items-center gap-1 text-xs text-muted-foreground"
            >
              <MessageSquare className="h-3 w-3" />
              <span>Typing...</span>
            </motion.div>
          )}
          
          {status === "meeting" && (
            <motion.div
              className="flex items-center gap-1"
              animate={{ opacity: [1, 0.5, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <Video className="h-4 w-4 text-red-500" />
              <span className="text-xs text-red-500">Live</span>
            </motion.div>
          )}
          
          {status === "coding" && (
            <motion.div
              className="flex items-center gap-1"
              animate={{ opacity: [1, 0.7, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <Code className="h-4 w-4 text-purple-500" />
              <span className="text-xs text-purple-500">Coding</span>
            </motion.div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}