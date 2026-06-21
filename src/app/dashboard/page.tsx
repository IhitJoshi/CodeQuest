"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAppStore } from "@/lib/store";
import { formatRelativeTime, getLevelFromXp } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  Flame,
  FolderKanban,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function DashboardPage() {
  const { user, projects, activities, getCurrentProject, updateStreak } = useAppStore();
  const currentProject = getCurrentProject();
  const levelInfo = getLevelFromXp(user.xp);
  const unlockedAchievements = user.achievements.filter((a) => a.unlocked).length;

  useEffect(() => {
    updateStreak();
  }, [updateStreak]);

  return (
    <DashboardLayout>
      <div className="space-y-6 pt-12 lg:pt-0">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">
            Welcome back, {user.name}! 👋
          </h1>
          <p className="text-text-secondary">Continue your learning journey</p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Level", value: levelInfo.level, sub: levelInfo.name, icon: Zap, color: "text-primary" },
            { label: "Total XP", value: user.xp, sub: `${levelInfo.xpToNext || 0} to next`, icon: Sparkles, color: "text-warning" },
            { label: "Streak", value: `${user.streak} days`, sub: "Keep it going!", icon: Flame, color: "text-error" },
            { label: "Achievements", value: unlockedAchievements, sub: `of ${user.achievements.length}`, icon: Trophy, color: "text-success" },
          ].map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card hover padding="sm">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-background-secondary flex items-center justify-center ${stat.color}`}>
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary">{stat.label}</p>
                    <p className="text-lg font-bold">{stat.value}</p>
                    <p className="text-xs text-text-secondary">{stat.sub}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        <Card>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold">XP Progress</span>
            <span className="text-sm text-text-secondary">{Math.round(levelInfo.progress)}%</span>
          </div>
          <ProgressBar value={levelInfo.progress} size="lg" />
        </Card>

        <div className="grid lg:grid-cols-2 gap-6">
          {currentProject ? (
            <Card hover>
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-5 h-5 text-primary" />
                <h2 className="font-bold">Current Project</h2>
              </div>
              <h3 className="text-xl font-bold mb-1">{currentProject.title}</h3>
              <p className="text-sm text-text-secondary mb-4">{currentProject.techStack}</p>
              <ProgressBar value={currentProject.progress} showLabel />
              <Link
                href={`/projects/${currentProject.id}`}
                className="inline-block mt-4 text-sm text-primary hover:underline"
              >
                Continue project →
              </Link>
            </Card>
          ) : (
            <EmptyState
              icon={FolderKanban}
              title="No Active Project"
              description="Start a new project to begin your guided learning journey."
              action={{ label: "Create Project", href: "/projects/new" }}
            />
          )}

          <Card>
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-success" />
              <h2 className="font-bold">Recent Activity</h2>
            </div>
            {activities.length > 0 ? (
              <div className="space-y-3">
                {activities.slice(0, 5).map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3 p-3 rounded-xl bg-background-secondary/50">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{activity.title}</p>
                      <p className="text-xs text-text-secondary">{activity.description}</p>
                    </div>
                    <span className="text-xs text-text-secondary shrink-0">
                      {formatRelativeTime(activity.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-text-secondary text-center py-8">No activity yet. Complete a task to get started!</p>
            )}
          </Card>
        </div>

        {projects.length > 0 && (
          <Card>
            <h2 className="font-bold mb-4">Learning Insights</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-success/5 border border-success/20">
                <p className="text-sm font-semibold text-success mb-2">Strong Areas</p>
                <p className="text-sm text-text-secondary">
                  {user.strongAreas.length > 0 ? user.strongAreas.join(", ") : "Complete more tasks to discover strengths"}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-warning/5 border border-warning/20">
                <p className="text-sm font-semibold text-warning mb-2">Areas to Improve</p>
                <p className="text-sm text-text-secondary">
                  {user.weakAreas.length > 0 ? user.weakAreas.join(", ") : "Complete more tasks to identify growth areas"}
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
