"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAppStore } from "@/lib/store";
import { motion } from "framer-motion";
import {
  Award,
  Code2,
  Database,
  Flame,
  Globe,
  Key,
  Star,
  Target,
  Trophy,
} from "lucide-react";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  component: Code2,
  api: Globe,
  database: Database,
  auth: Key,
  trophy: Trophy,
  flame: Flame,
  star: Star,
  target: Target,
};

export default function AchievementsPage() {
  const { user } = useAppStore();
  const unlocked = user.achievements.filter((a) => a.unlocked);
  const locked = user.achievements.filter((a) => !a.unlocked);

  return (
    <DashboardLayout>
      <div className="space-y-6 pt-12 lg:pt-0">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Achievements</h1>
          <p className="text-text-secondary">
            {unlocked.length} of {user.achievements.length} unlocked
          </p>
        </div>

        {unlocked.length === 0 && locked.length === user.achievements.length ? (
          <EmptyState
            icon={Award}
            title="No Achievements Yet"
            description="Complete tasks and projects to unlock achievements and track your milestones."
            action={{ label: "Start a Project", href: "/projects/new" }}
          />
        ) : (
          <>
            {unlocked.length > 0 && (
              <div>
                <h2 className="text-lg font-bold mb-4">Unlocked</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {unlocked.map((achievement, i) => {
                    const Icon = iconMap[achievement.icon] || Award;
                    return (
                      <motion.div
                        key={achievement.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <Card className="border-success/30 bg-success/5">
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-xl bg-success/20 flex items-center justify-center shrink-0">
                              <Icon className="w-6 h-6 text-success" />
                            </div>
                            <div>
                              <h3 className="font-bold">{achievement.title}</h3>
                              <p className="text-sm text-text-secondary">{achievement.description}</p>
                            </div>
                          </div>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}

            {locked.length > 0 && (
              <div>
                <h2 className="text-lg font-bold mb-4">Locked</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {locked.map((achievement) => {
                    const Icon = iconMap[achievement.icon] || Award;
                    return (
                      <Card key={achievement.id} className="opacity-60">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-xl bg-background-secondary flex items-center justify-center shrink-0">
                            <Icon className="w-6 h-6 text-text-secondary" />
                          </div>
                          <div>
                            <h3 className="font-bold text-text-secondary">{achievement.title}</h3>
                            <p className="text-sm text-text-secondary">{achievement.description}</p>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
