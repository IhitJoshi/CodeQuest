"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useAppStore } from "@/lib/store";
import { cn, getDifficultyColor } from "@/lib/utils";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle, Lock, Play } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";

export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = params.id as string;
  const { getProject, setCurrentProject } = useAppStore();
  const project = getProject(projectId);

  useEffect(() => {
    if (projectId) setCurrentProject(projectId);
  }, [projectId, setCurrentProject]);

  if (!project) {
    return (
      <DashboardLayout>
        <div className="text-center py-20 pt-12 lg:pt-0">
          <h2 className="text-xl font-bold mb-2">Project not found</h2>
          <Link href="/projects" className="text-primary hover:underline">Back to projects</Link>
        </div>
      </DashboardLayout>
    );
  }

  const completedTasks = project.tasks.filter((t) => t.status === "completed").length;

  return (
    <DashboardLayout>
      <div className="space-y-6 pt-12 lg:pt-0">
        <Link href="/projects" className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary">
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>

        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">{project.title}</h1>
          <p className="text-text-secondary">{project.techStack} · <span className="capitalize">{project.experienceLevel}</span></p>
        </div>

        <Card>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <p className="text-sm text-text-secondary">Progress</p>
              <p className="text-2xl font-bold">{completedTasks} / {project.tasks.length} tasks</p>
            </div>
            <div className="w-full sm:w-64">
              <ProgressBar value={project.progress} showLabel />
            </div>
          </div>
        </Card>

        <div>
          <h2 className="text-lg font-bold mb-4">Learning Roadmap</h2>
          <div className="space-y-3">
            {project.tasks.map((task, i) => {
              const isLocked = task.status === "locked";
              const isCompleted = task.status === "completed";
              const isActive = task.status === "available" || task.status === "in_progress";

              const content = (
                <Card
                  className={cn(
                    "transition-all",
                    isActive && "border-primary/30 bg-primary/5",
                    isLocked && "opacity-60"
                  )}
                  padding="sm"
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm",
                      isCompleted ? "bg-success/20 text-success" :
                      isActive ? "bg-primary/20 text-primary" :
                      "bg-background-secondary text-text-secondary"
                    )}>
                      {isCompleted ? <CheckCircle className="w-5 h-5" /> :
                       isLocked ? <Lock className="w-4 h-4" /> :
                       task.taskNumber}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-semibold truncate">{task.title}</h3>
                        <span className={cn("px-2 py-0.5 rounded text-xs capitalize border shrink-0", getDifficultyColor(task.difficulty))}>
                          {task.difficulty}
                        </span>
                      </div>
                      <p className="text-sm text-text-secondary truncate">{task.objective}</p>
                    </div>
                    {isActive && (
                      <Play className="w-5 h-5 text-primary shrink-0" />
                    )}
                  </div>
                </Card>
              );

              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  {isLocked ? content : (
                    <Link href={`/projects/${project.id}/tasks/${task.id}`}>
                      {content}
                    </Link>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
