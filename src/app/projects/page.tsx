"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useAppStore } from "@/lib/store";
import { cn, getDifficultyColor, formatRelativeTime } from "@/lib/utils";
import { motion } from "framer-motion";
import { CheckCircle, Clock, FolderKanban, Lock, Plus } from "lucide-react";
import Link from "next/link";

export default function ProjectsPage() {
  const { projects, setCurrentProject } = useAppStore();

  return (
    <DashboardLayout>
      <div className="space-y-6 pt-12 lg:pt-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Projects</h1>
            <p className="text-text-secondary">Your guided learning projects</p>
          </div>
          <Link href="/projects/new">
            <Button>
              <Plus className="w-4 h-4" />
              New Project
            </Button>
          </Link>
        </div>

        {projects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No Projects Yet"
            description="Create your first project and start learning by building real applications step-by-step."
            action={{ label: "Create Project", href: "/projects/new" }}
          />
        ) : (
          <div className="grid gap-4">
            {projects.map((project, i) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link href={`/projects/${project.id}`} onClick={() => setCurrentProject(project.id)}>
                  <Card hover>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-lg font-bold truncate">{project.title}</h3>
                          <span className={cn(
                            "px-2 py-0.5 rounded text-xs font-medium capitalize",
                            project.status === "completed" ? "bg-success/10 text-success" : "bg-primary/10 text-primary"
                          )}>
                            {project.status}
                          </span>
                        </div>
                        <p className="text-sm text-text-secondary mb-2">{project.techStack}</p>
                        <div className="flex items-center gap-4 text-xs text-text-secondary">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatRelativeTime(project.createdAt)}
                          </span>
                          <span className="capitalize">{project.experienceLevel}</span>
                          <span>{project.tasks.filter((t) => t.status === "completed").length}/{project.tasks.length} tasks</span>
                        </div>
                      </div>
                      <div className="w-full sm:w-48">
                        <ProgressBar value={project.progress} showLabel />
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export function TaskStatusIcon({ status }: { status: string }) {
  if (status === "completed") return <CheckCircle className="w-4 h-4 text-success" />;
  if (status === "locked") return <Lock className="w-4 h-4 text-text-secondary" />;
  return <div className="w-4 h-4 rounded-full border-2 border-primary" />;
}
