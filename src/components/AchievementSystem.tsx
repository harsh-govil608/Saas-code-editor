"use client";

import { useState, useEffect } from "react";
import { Card } from "./ui/card";
import { TrophyIcon, StarIcon, ZapIcon, FlameIcon, RocketIcon, HeartIcon } from "lucide-react";
import { Progress } from "./ui/progress";

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  progress: number;
  maxProgress: number;
  unlocked: boolean;
}

const achievements: Achievement[] = [
  {
    id: "first-code",
    title: "Hello World!",
    description: "Write your first line of code",
    icon: StarIcon,
    color: "text-yellow-500",
    progress: 1,
    maxProgress: 1,
    unlocked: true,
  },
  {
    id: "speed-coder",
    title: "Speed Demon",
    description: "Type 100 characters in 30 seconds",
    icon: ZapIcon,
    color: "text-blue-500",
    progress: 75,
    maxProgress: 100,
    unlocked: false,
  },
  {
    id: "problem-solver",
    title: "Problem Solver",
    description: "Complete 5 coding challenges",
    icon: TrophyIcon,
    color: "text-purple-500",
    progress: 3,
    maxProgress: 5,
    unlocked: false,
  },
  {
    id: "streak-master",
    title: "On Fire!",
    description: "Maintain a 7-day coding streak",
    icon: FlameIcon,
    color: "text-orange-500",
    progress: 4,
    maxProgress: 7,
    unlocked: false,
  },
  {
    id: "explorer",
    title: "Explorer",
    description: "Try all available languages",
    icon: RocketIcon,
    color: "text-emerald-500",
    progress: 2,
    maxProgress: 3,
    unlocked: false,
  },
  {
    id: "helper",
    title: "Community Hero",
    description: "Help 10 other developers",
    icon: HeartIcon,
    color: "text-pink-500",
    progress: 0,
    maxProgress: 10,
    unlocked: false,
  },
];

export default function AchievementSystem() {
  const [showNotification, setShowNotification] = useState(false);
  const [latestAchievement, setLatestAchievement] = useState<Achievement | null>(null);
  const [hoveredAchievement, setHoveredAchievement] = useState<string | null>(null);

  // Simulate achievement unlock
  useEffect(() => {
    const timer = setTimeout(() => {
      const achievement = achievements.find(a => a.id === "speed-coder");
      if (achievement && !achievement.unlocked) {
        achievement.unlocked = true;
        achievement.progress = achievement.maxProgress;
        setLatestAchievement(achievement);
        setShowNotification(true);
        
        setTimeout(() => setShowNotification(false), 5000);
      }
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const totalPoints = achievements.reduce((acc, a) => acc + (a.unlocked ? 100 : (a.progress / a.maxProgress) * 100), 0);
  const level = Math.floor(totalPoints / 200) + 1;
  const levelProgress = (totalPoints % 200) / 2;

  return (
    <div className="space-y-6">
      {/* Achievement Notification */}
      {showNotification && latestAchievement && (
        <div className="fixed top-20 right-4 z-50 animate-slide-in">
          <Card className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-4 shadow-2xl border-0">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-full animate-bounce">
                <TrophyIcon className="h-6 w-6" />
              </div>
              <div>
                <p className="font-semibold">Achievement Unlocked!</p>
                <p className="text-sm opacity-90">{latestAchievement.title}</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Level Progress */}
      <Card className="p-6 bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 flex items-center justify-center animate-pulse-glow">
                  <span className="text-2xl font-bold text-white">{level}</span>
                </div>
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center">
                  <StarIcon className="h-4 w-4 text-white" />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Level {level} Developer</h3>
                <p className="text-sm text-gray-400">{Math.floor(totalPoints)} total points</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-400">Next level in</p>
              <p className="text-lg font-semibold text-white">{200 - (totalPoints % 200)} points</p>
            </div>
          </div>
          <Progress value={levelProgress} className="h-2" />
        </div>
      </Card>

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {achievements.map((achievement) => (
          <Card
            key={achievement.id}
            className={`relative overflow-hidden transition-all duration-300 hover:scale-105 ${
              achievement.unlocked
                ? "bg-gradient-to-br from-slate-800 to-slate-700 border-slate-600"
                : "bg-slate-900/50 border-slate-800"
            }`}
            onMouseEnter={() => setHoveredAchievement(achievement.id)}
            onMouseLeave={() => setHoveredAchievement(null)}
          >
            {achievement.unlocked && (
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-blue-600/10" />
            )}
            
            <div className="relative p-4">
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-full ${
                  achievement.unlocked
                    ? "bg-gradient-to-r from-purple-600 to-blue-600"
                    : "bg-slate-800"
                }`}>
                  <achievement.icon className={`h-5 w-5 ${
                    achievement.unlocked ? "text-white" : achievement.color
                  }`} />
                </div>
                
                <div className="flex-1">
                  <h4 className={`font-semibold ${
                    achievement.unlocked ? "text-white" : "text-gray-400"
                  }`}>
                    {achievement.title}
                  </h4>
                  <p className="text-xs text-gray-500 mt-1">{achievement.description}</p>
                  
                  {!achievement.unlocked && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                        <span>Progress</span>
                        <span>{achievement.progress}/{achievement.maxProgress}</span>
                      </div>
                      <Progress 
                        value={(achievement.progress / achievement.maxProgress) * 100} 
                        className="h-1"
                      />
                    </div>
                  )}
                  
                  {achievement.unlocked && (
                    <div className="mt-2 flex items-center gap-1">
                      <StarIcon className="h-3 w-3 text-yellow-500" />
                      <span className="text-xs text-yellow-500 font-semibold">+100 points</span>
                    </div>
                  )}
                </div>
              </div>
              
              {hoveredAchievement === achievement.id && achievement.unlocked && (
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-blue-600/20 animate-pulse" />
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}