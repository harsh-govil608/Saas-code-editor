"use client";

import React, { useEffect, useState } from "react";
import { useQuery, useMutation, usePaginatedQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import {
  Bell,
  Calendar,
  Code,
  Users,
  Settings,
  Trophy,
  X,
  Check,
  ExternalLink,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { formatDistanceToNow } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface NotificationItemProps {
  notification: any;
  onMarkAsRead: (id: Id<"notifications">) => void;
  onDelete: (id: Id<"notifications">) => void;
}

const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onMarkAsRead,
  onDelete,
}) => {
  const getIcon = () => {
    switch (notification.type) {
      case "interview_scheduled":
        return <Calendar className="h-4 w-4" />;
      case "interview_reminder":
        return <Bell className="h-4 w-4" />;
      case "code_review":
        return <Code className="h-4 w-4" />;
      case "team_invite":
        return <Users className="h-4 w-4" />;
      case "system_update":
        return <Settings className="h-4 w-4" />;
      case "achievement_unlocked":
        return <Trophy className="h-4 w-4" />;
      default:
        return <Bell className="h-4 w-4" />;
    }
  };

  const getTypeColor = () => {
    switch (notification.type) {
      case "interview_scheduled":
        return "text-blue-500";
      case "interview_reminder":
        return "text-yellow-500";
      case "code_review":
        return "text-purple-500";
      case "team_invite":
        return "text-green-500";
      case "system_update":
        return "text-gray-500";
      case "achievement_unlocked":
        return "text-yellow-400";
      default:
        return "text-gray-500";
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      className={cn(
        "p-3 border-b last:border-b-0 hover:bg-accent/50 transition-colors",
        !notification.read && "bg-accent/20"
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn("mt-1", getTypeColor())}>{getIcon()}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <p className="font-medium text-sm">{notification.title}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {notification.message}
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                {formatDistanceToNow(new Date(notification.createdAt), {
                  addSuffix: true,
                })}
              </p>
              {notification.actionUrl && (
                <a
                  href={notification.actionUrl}
                  className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-2"
                >
                  View Details
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
            <div className="flex items-center gap-1">
              {!notification.read && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0"
                  onClick={() => onMarkAsRead(notification._id)}
                >
                  <Check className="h-3 w-3" />
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                className="h-6 w-6 p-0"
                onClick={() => onDelete(notification._id)}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default function RealtimeNotifications() {
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  
  // Cursor-paginated infinite scroll: loads 15, then "Load more" fetches the next page.
  const {
    results: notifications,
    status,
    loadMore,
  } = usePaginatedQuery(
    api.notifications.listPaginated,
    { unreadOnly: filter === "unread" },
    { initialNumItems: 15 }
  );

  const unreadCount = useQuery(api.notifications.getUnreadCount);
  
  const markAsRead = useMutation(api.notifications.markAsRead);
  const markAllAsRead = useMutation(api.notifications.markAllAsRead);
  const deleteNotification = useMutation(api.notifications.deleteNotification);

  useEffect(() => {
    if (unreadCount && unreadCount > 0) {
      const interval = setInterval(() => {
        const audio = new Audio("/notification-sound.mp3");
        audio.volume = 0.3;
        audio.play().catch(() => {});
      }, 60000);

      return () => clearInterval(interval);
    }
  }, [unreadCount]);

  const handleMarkAsRead = async (id: Id<"notifications">) => {
    await markAsRead({ notificationId: id });
    toast.success("Marked as read");
  };

  const handleDelete = async (id: Id<"notifications">) => {
    await deleteNotification({ notificationId: id });
    toast.success("Notification deleted");
  };

  const handleMarkAllAsRead = async () => {
    const result = await markAllAsRead();
    toast.success(`Marked ${result.marked} notifications as read`);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="relative">
          <Bell className="h-4 w-4" />
          {unreadCount && unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </motion.span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 p-0">
        <div className="border-b px-4 py-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Notifications</h3>
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-md border">
                <Button
                  size="sm"
                  variant={filter === "all" ? "default" : "ghost"}
                  className="h-7 rounded-r-none"
                  onClick={() => setFilter("all")}
                >
                  All
                </Button>
                <Button
                  size="sm"
                  variant={filter === "unread" ? "default" : "ghost"}
                  className="h-7 rounded-l-none"
                  onClick={() => setFilter("unread")}
                >
                  Unread
                </Button>
              </div>
              {unreadCount && unreadCount > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleMarkAllAsRead}
                >
                  Mark all read
                </Button>
              )}
            </div>
          </div>
        </div>

        <ScrollArea className="h-[400px]">
          {notifications.length > 0 ? (
            <>
              <AnimatePresence>
                {notifications.map((notification) => (
                  <NotificationItem
                    key={notification._id}
                    notification={notification}
                    onMarkAsRead={handleMarkAsRead}
                    onDelete={handleDelete}
                  />
                ))}
              </AnimatePresence>
              {status === "CanLoadMore" && (
                <div className="p-3 text-center">
                  <Button size="sm" variant="ghost" onClick={() => loadMore(10)}>
                    Load more
                  </Button>
                </div>
              )}
              {status === "LoadingMore" && (
                <div className="p-3 text-center text-xs text-muted-foreground">Loading…</div>
              )}
            </>
          ) : status === "LoadingFirstPage" ? (
            <div className="p-8 text-center text-muted-foreground text-sm">Loading…</div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No notifications</p>
              <p className="text-xs mt-1">
                {filter === "unread" ? "You're all caught up!" : "Your notification center is empty"}
              </p>
            </div>
          )}
        </ScrollArea>

        <div className="border-t p-3">
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => setIsOpen(false)}
          >
            Close
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}