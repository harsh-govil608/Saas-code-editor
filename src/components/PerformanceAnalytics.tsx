"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Button } from "./ui/button";
import {
  Activity,
  Clock,
  Code,
  TrendingUp,
  TrendingDown,
  Users,
  FileCode,
  GitCommit,
  Timer,
  Zap,
  Bug,
  CheckCircle,
  AlertCircle,
  BarChart3,
  LineChart,
  PieChart,
  Target,
  Award,
  Flame,
  Calendar
} from "lucide-react";

interface CodeMetrics {
  linesWritten: number;
  filesCreated: number;
  commitsToday: number;
  activeTime: string;
  productivity: number;
  bugsFixed: number;
  testsWritten: number;
  codeQuality: number;
}

interface LanguageStats {
  language: string;
  percentage: number;
  lines: number;
  color: string;
}

interface ActivityData {
  hour: number;
  commits: number;
  lines: number;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  progress: number;
  total: number;
  unlocked: boolean;
}

export default function PerformanceAnalytics() {
  const [metrics, setMetrics] = useState<CodeMetrics>({
    linesWritten: 1247,
    filesCreated: 23,
    commitsToday: 8,
    activeTime: "5h 32m",
    productivity: 87,
    bugsFixed: 12,
    testsWritten: 45,
    codeQuality: 92
  });

  const [languageStats] = useState<LanguageStats[]>([
    { language: "TypeScript", percentage: 45, lines: 5620, color: "bg-blue-500" },
    { language: "JavaScript", percentage: 25, lines: 3125, color: "bg-yellow-500" },
    { language: "CSS", percentage: 15, lines: 1875, color: "bg-purple-500" },
    { language: "HTML", percentage: 10, lines: 1250, color: "bg-orange-500" },
    { language: "JSON", percentage: 5, lines: 625, color: "bg-green-500" }
  ]);

  const [weeklyActivity] = useState<ActivityData[]>([
    { hour: 9, commits: 2, lines: 150 },
    { hour: 10, commits: 3, lines: 280 },
    { hour: 11, commits: 5, lines: 420 },
    { hour: 12, commits: 2, lines: 180 },
    { hour: 13, commits: 1, lines: 90 },
    { hour: 14, commits: 4, lines: 350 },
    { hour: 15, commits: 6, lines: 520 },
    { hour: 16, commits: 4, lines: 380 },
    { hour: 17, commits: 3, lines: 250 }
  ]);

  const [achievements] = useState<Achievement[]>([
    {
      id: "1",
      title: "Speed Coder",
      description: "Write 1000 lines in a day",
      icon: <Zap className="h-5 w-5" />,
      progress: 1247,
      total: 1000,
      unlocked: true
    },
    {
      id: "2",
      title: "Bug Hunter",
      description: "Fix 10 bugs",
      icon: <Bug className="h-5 w-5" />,
      progress: 12,
      total: 10,
      unlocked: true
    },
    {
      id: "3",
      title: "Test Master",
      description: "Write 50 tests",
      icon: <CheckCircle className="h-5 w-5" />,
      progress: 45,
      total: 50,
      unlocked: false
    },
    {
      id: "4",
      title: "Commit Streak",
      description: "Commit for 7 days straight",
      icon: <Flame className="h-5 w-5" />,
      progress: 5,
      total: 7,
      unlocked: false
    },
    {
      id: "5",
      title: "Code Quality",
      description: "Maintain 90% code quality",
      icon: <Award className="h-5 w-5" />,
      progress: 92,
      total: 90,
      unlocked: true
    },
    {
      id: "6",
      title: "Collaborator",
      description: "Work with 5 team members",
      icon: <Users className="h-5 w-5" />,
      progress: 3,
      total: 5,
      unlocked: false
    }
  ]);

  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month'>('today');
  const [streak, setStreak] = useState(5);

  useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      setMetrics(prev => ({
        ...prev,
        linesWritten: prev.linesWritten + Math.floor(Math.random() * 10),
        activeTime: updateActiveTime(prev.activeTime)
      }));
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const updateActiveTime = (time: string): string => {
    const [hours, minutes] = time.split('h ');
    const totalMinutes = parseInt(hours) * 60 + parseInt(minutes) + 1;
    const newHours = Math.floor(totalMinutes / 60);
    const newMinutes = totalMinutes % 60;
    return `${newHours}h ${newMinutes}m`;
  };

  const getProductivityColor = (value: number) => {
    if (value >= 80) return "text-green-500";
    if (value >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  const getMaxActivity = () => {
    return Math.max(...weeklyActivity.map(a => a.lines));
  };

  return (
    <div className="space-y-4 p-4">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Lines Written</CardTitle>
            <Code className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.linesWritten.toLocaleString()}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
              +12% from yesterday
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.activeTime}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <Activity className="mr-1 h-3 w-3" />
              Productive session
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Commits Today</CardTitle>
            <GitCommit className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.commitsToday}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <Flame className="mr-1 h-3 w-3 text-orange-500" />
              {streak} day streak
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Productivity</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getProductivityColor(metrics.productivity)}`}>
              {metrics.productivity}%
            </div>
            <Progress value={metrics.productivity} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Activity Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Coding Activity</CardTitle>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={selectedPeriod === 'today' ? 'default' : 'outline'}
                  onClick={() => setSelectedPeriod('today')}
                >
                  Today
                </Button>
                <Button
                  size="sm"
                  variant={selectedPeriod === 'week' ? 'default' : 'outline'}
                  onClick={() => setSelectedPeriod('week')}
                >
                  Week
                </Button>
                <Button
                  size="sm"
                  variant={selectedPeriod === 'month' ? 'default' : 'outline'}
                  onClick={() => setSelectedPeriod('month')}
                >
                  Month
                </Button>
              </div>
            </div>
            <CardDescription>Your coding patterns throughout the day</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-end justify-between gap-2">
              {weeklyActivity.map((activity, index) => (
                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full bg-secondary rounded-t flex flex-col justify-end relative">
                    <div
                      className="bg-primary rounded-t transition-all duration-300 hover:bg-primary/80"
                      style={{ 
                        height: `${(activity.lines / getMaxActivity()) * 200}px`,
                        minHeight: '4px'
                      }}
                    >
                      <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-medium opacity-0 hover:opacity-100 transition-opacity">
                        {activity.lines}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">{activity.hour}:00</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 bg-primary rounded" />
                Lines of code
              </div>
              <div>Peak: 3:00 PM - 520 lines</div>
            </div>
          </CardContent>
        </Card>

        {/* Language Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Language Distribution</CardTitle>
            <CardDescription>Code breakdown by language</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {languageStats.map((lang, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{lang.language}</span>
                    <span className="text-muted-foreground">{lang.percentage}%</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${lang.color}`}
                      style={{ width: `${lang.percentage}%` }}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {lang.lines.toLocaleString()} lines
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Achievements and Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Achievements */}
        <Card>
          <CardHeader>
            <CardTitle>Achievements</CardTitle>
            <CardDescription>Unlock badges as you code</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {achievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className={`p-3 rounded-lg border ${
                    achievement.unlocked 
                      ? 'bg-primary/10 border-primary' 
                      : 'bg-secondary border-border'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className={achievement.unlocked ? 'text-primary' : 'text-muted-foreground'}>
                      {achievement.icon}
                    </div>
                    <span className="text-sm font-medium">{achievement.title}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    {achievement.description}
                  </p>
                  <div className="space-y-1">
                    <Progress 
                      value={(achievement.progress / achievement.total) * 100} 
                      className="h-1"
                    />
                    <div className="text-xs text-muted-foreground">
                      {achievement.progress} / {achievement.total}
                    </div>
                  </div>
                  {achievement.unlocked && (
                    <Badge variant="default" className="mt-2 text-xs">
                      Unlocked
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Metrics</CardTitle>
            <CardDescription>Your coding efficiency stats</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCode className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Files Created</span>
                </div>
                <span className="text-sm font-bold">{metrics.filesCreated}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bug className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Bugs Fixed</span>
                </div>
                <span className="text-sm font-bold">{metrics.bugsFixed}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Tests Written</span>
                </div>
                <span className="text-sm font-bold">{metrics.testsWritten}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Code Quality</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">{metrics.codeQuality}%</span>
                  <Badge variant="outline" className="text-xs">Excellent</Badge>
                </div>
              </div>

              <div className="pt-4 border-t">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Weekly Goal</span>
                  <span className="text-xs text-muted-foreground">5,000 lines</span>
                </div>
                <Progress value={72} className="mb-2" />
                <p className="text-xs text-muted-foreground">
                  3,600 / 5,000 lines completed
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}