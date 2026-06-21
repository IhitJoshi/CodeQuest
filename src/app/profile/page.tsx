"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useAppStore } from "@/lib/store";
import { getLevelFromXp } from "@/lib/utils";
import { LEVELS } from "@/types";
import { Flame, Trophy, Zap } from "lucide-react";

export default function ProfilePage() {
  const { user, projects, activities } = useAppStore();
  const levelInfo = getLevelFromXp(user.xp);
  const completedProjects = projects.filter((p) => p.status === "completed").length;
  const completedTasks = projects.reduce(
    (acc, p) => acc + p.tasks.filter((t) => t.status === "completed").length,
    0
  );
  const unlockedAchievements = user.achievements.filter((a) => a.unlocked).length;

  return (
    <DashboardLayout>
      <div className="space-y-6 pt-12 lg:pt-0 max-w-2xl">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Profile</h1>
          <p className="text-text-secondary">Your learning journey stats</p>
        </div>

        <Card>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-2xl font-bold">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold">{user.name}</h2>
              <p className="text-text-secondary">{user.email}</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-background-secondary/50 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-5 h-5 text-primary" />
              <span className="font-bold">Level {levelInfo.level} — {levelInfo.name}</span>
            </div>
            <ProgressBar value={levelInfo.progress} showLabel />
            <p className="text-sm text-text-secondary mt-2">{user.xp} total XP</p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 rounded-xl bg-background-secondary/50">
              <Flame className="w-5 h-5 text-error mx-auto mb-1" />
              <p className="text-lg font-bold">{user.streak}</p>
              <p className="text-xs text-text-secondary">Day Streak</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-background-secondary/50">
              <Trophy className="w-5 h-5 text-warning mx-auto mb-1" />
              <p className="text-lg font-bold">{unlockedAchievements}</p>
              <p className="text-xs text-text-secondary">Achievements</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-background-secondary/50">
              <p className="text-lg font-bold">{completedTasks}</p>
              <p className="text-xs text-text-secondary">Tasks Done</p>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="font-bold mb-4">Statistics</h3>
          <div className="space-y-3">
            {[
              { label: "Projects Started", value: projects.length },
              { label: "Projects Completed", value: completedProjects },
              { label: "Tasks Completed", value: completedTasks },
              { label: "Total Activities", value: activities.length },
            ].map((stat) => (
              <div key={stat.label} className="flex justify-between text-sm">
                <span className="text-text-secondary">{stat.label}</span>
                <span className="font-semibold">{stat.value}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="font-bold mb-4">Level Progression</h3>
          <div className="space-y-2">
            {LEVELS.map((level) => (
              <div
                key={level.level}
                className={`flex items-center justify-between p-3 rounded-xl text-sm ${
                  user.level >= level.level ? "bg-primary/10 border border-primary/20" : "bg-background-secondary/50"
                }`}
              >
                <span className="font-medium">Level {level.level}: {level.name}</span>
                <span className="text-text-secondary">{level.xpRequired} XP</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
