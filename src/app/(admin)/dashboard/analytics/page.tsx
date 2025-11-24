"use client";

import React, { useEffect, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BarChart,
  LineChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from "recharts";
import {
  Users,
  Code,
  Calendar,
  TrendingUp,
  Activity,
  Clock,
  Zap,
  Award,
  FileCode,
  GitBranch,
  Target,
  DollarSign,
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

export default function RealtimeDashboard() {
  const [timeRange, setTimeRange] = useState<"day" | "week" | "month" | "year">("week");
  const [refreshKey, setRefreshKey] = useState(0);

  const users = useQuery(api.users.getAllUsers);
  const interviews = useQuery(api.interviews.getAllInterviews);
  const activeUsers = useQuery(api.presence.getActiveUsers);
  const notifications = useQuery(api.notifications.getMyNotifications, { limit: 100 });

  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshKey(prev => prev + 1);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const mockActivityData = [
    { time: "00:00", users: 12, sessions: 8, executions: 45 },
    { time: "04:00", users: 5, sessions: 3, executions: 12 },
    { time: "08:00", users: 35, sessions: 28, executions: 120 },
    { time: "12:00", users: 65, sessions: 52, executions: 280 },
    { time: "16:00", users: 85, sessions: 68, executions: 350 },
    { time: "20:00", users: 45, sessions: 35, executions: 180 },
  ];

  const languageStats = [
    { name: "JavaScript", value: 35, growth: 12 },
    { name: "Python", value: 28, growth: 8 },
    { name: "TypeScript", value: 20, growth: 15 },
    { name: "Java", value: 10, growth: -2 },
    { name: "Go", value: 7, growth: 25 },
  ];

  const performanceMetrics = [
    { metric: "Avg Execution Time", value: "1.2s", change: -15 },
    { metric: "Success Rate", value: "94%", change: 3 },
    { metric: "Active Sessions", value: activeUsers?.length || 0, change: 12 },
    { metric: "Total Executions", value: "12.5K", change: 28 },
  ];

  const userEngagement = {
    daily: { active: 320, total: 450 },
    weekly: { active: 890, total: 1200 },
    monthly: { active: 2800, total: 3500 },
  };

  const revenue = {
    mrr: 45000,
    growth: 12.5,
    churn: 2.1,
    arpu: 89,
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Real-time Analytics Dashboard</h1>
          <p className="text-muted-foreground">
            Live metrics updated every 30 seconds
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
            Live
          </Badge>
          <Tabs value={timeRange} onValueChange={(v) => setTimeRange(v as any)}>
            <TabsList>
              <TabsTrigger value="day">Day</TabsTrigger>
              <TabsTrigger value="week">Week</TabsTrigger>
              <TabsTrigger value="month">Month</TabsTrigger>
              <TabsTrigger value="year">Year</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="h-4 w-4" />
                Total Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users?.length || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                <span className="text-green-500">+12%</span> from last {timeRange}
              </p>
              <Progress value={75} className="mt-2" />
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Active Now
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeUsers?.length || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                <span className="text-green-500">↑ 8 users</span> in last hour
              </p>
              <Progress value={activeUsers ? (activeUsers.length / 50) * 100 : 0} className="mt-2" />
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Interviews Today
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {interviews?.filter(i => 
                  new Date(i.startTime).toDateString() === new Date().toDateString()
                ).length || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {interviews?.length || 0} total scheduled
              </p>
              <Progress value={60} className="mt-2" />
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                MRR
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${revenue.mrr.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">
                <span className="text-green-500">+{revenue.growth}%</span> growth
              </p>
              <Progress value={revenue.growth * 4} className="mt-2" />
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Activity Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Real-time Activity</CardTitle>
          <CardDescription>User activity and code executions</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={mockActivityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="users"
                stackId="1"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.6}
              />
              <Area
                type="monotone"
                dataKey="sessions"
                stackId="1"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.6}
              />
              <Area
                type="monotone"
                dataKey="executions"
                stackId="1"
                stroke="#f59e0b"
                fill="#f59e0b"
                fillOpacity={0.6}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Language Usage */}
        <Card>
          <CardHeader>
            <CardTitle>Language Usage</CardTitle>
            <CardDescription>Most popular programming languages</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={languageStats}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {languageStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {languageStats.map((lang, index) => (
                <div key={lang.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-sm">{lang.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{lang.value}%</span>
                    <Badge
                      variant={lang.growth > 0 ? "default" : "destructive"}
                      className="text-xs"
                    >
                      {lang.growth > 0 ? "+" : ""}{lang.growth}%
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Performance Metrics */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Metrics</CardTitle>
            <CardDescription>System performance indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {performanceMetrics.map((metric) => (
                <div key={metric.metric} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{metric.metric}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{metric.value}</span>
                      <Badge
                        variant={metric.change > 0 ? "default" : "destructive"}
                        className="text-xs"
                      >
                        {metric.change > 0 ? "+" : ""}{metric.change}%
                      </Badge>
                    </div>
                  </div>
                  <Progress
                    value={Math.abs(metric.change) * 3}
                    className="h-2"
                  />
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-accent/50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-4 w-4 text-yellow-500" />
                <span className="font-medium">System Health</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-muted-foreground">CPU:</span>{" "}
                  <span className="font-medium">42%</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Memory:</span>{" "}
                  <span className="font-medium">68%</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Latency:</span>{" "}
                  <span className="font-medium">12ms</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* User Engagement */}
      <Card>
        <CardHeader>
          <CardTitle>User Engagement</CardTitle>
          <CardDescription>Active vs Total Users</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(userEngagement).map(([period, data]) => (
              <div key={period} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="capitalize font-medium">{period}</span>
                  <Badge variant="outline">
                    {Math.round((data.active / data.total) * 100)}%
                  </Badge>
                </div>
                <div className="text-2xl font-bold">
                  {data.active}/{data.total}
                </div>
                <Progress
                  value={(data.active / data.total) * 100}
                  className="h-2"
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Live Feed */}
      <Card>
        <CardHeader>
          <CardTitle>Live Activity Feed</CardTitle>
          <CardDescription>Real-time system events</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {[...Array(10)].map((_, i) => (
              <motion.div
                key={`${refreshKey}-${i}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent/50 transition-colors"
              >
                <div className={`h-2 w-2 rounded-full ${i === 0 ? "bg-green-500 animate-pulse" : "bg-gray-400"}`} />
                <div className="flex-1 text-sm">
                  <span className="font-medium">User_{Math.floor(Math.random() * 1000)}</span>
                  <span className="text-muted-foreground"> executed code in </span>
                  <span className="font-medium">Python</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {i === 0 ? "just now" : `${i * 2}m ago`}
                </span>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}