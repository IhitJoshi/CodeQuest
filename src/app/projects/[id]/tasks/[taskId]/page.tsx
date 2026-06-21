"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { CodeEditor } from "@/components/task/CodeEditor";
import { TaskLearningPanel } from "@/components/task/TaskLearningPanel";
import { ReviewPanel, SolutionPanel } from "@/components/task/ReviewPanel";
import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/lib/store";
import { detectLanguage } from "@/lib/utils";
import type { CodeReview, TaskSolution } from "@/types";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Send } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

export default function TaskPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const taskId = params.taskId as string;

  const { getProject, saveTaskCode, useHint, submitTask, updateTask } = useAppStore();
  const project = getProject(projectId);
  const task = project?.tasks.find((t) => t.id === taskId);

  const [code, setCode] = useState("");
  const [review, setReview] = useState<CodeReview | null>(null);
  const [solution, setSolution] = useState<TaskSolution | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [solutionLoading, setSolutionLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (task) {
      setCode(task.savedCode || task.starterCode || "");
      if (task.solution) setSolution(task.solution);
    }
  }, [task]);

  const handleSave = useCallback(
    (value: string) => {
      if (projectId && taskId) saveTaskCode(projectId, taskId, value);
    },
    [projectId, taskId, saveTaskCode]
  );

  const handleUseHint = () => {
    useHint(projectId, taskId);
  };

  const handleSubmit = async () => {
    if (!task || !code.trim()) return;
    setSubmitting(true);
    setReviewLoading(true);
    setReview(null);

    try {
      handleSave(code);
      const res = await fetch("/api/ai/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task, code }),
      });
      const reviewResult: CodeReview = await res.json();
      setReview(reviewResult);
      submitTask(projectId, taskId, reviewResult);
    } catch {
      setReview({
        score: 0,
        status: "failed",
        strengths: [],
        issues: ["Failed to submit. Please try again."],
        recommendations: [],
        learningSuggestions: [],
      });
    } finally {
      setSubmitting(false);
      setReviewLoading(false);
    }
  };

  const handleRevealSolution = async () => {
    if (!task) return;
    // Always fetch a fresh solution to avoid showing stale/placeholder data
    setSolution(null);
    setSolutionLoading(true);
    try {
      const res = await fetch("/api/ai/solution", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task }),
      });
      if (!res.ok) {
        throw new Error("Failed to fetch solution");
      }
      const sol: TaskSolution = await res.json();
      setSolution(sol);
      updateTask(projectId, taskId, { solution: sol });
    } catch (error) {
      console.error("Solution fetch error:", error);
      setSolution(null);
    } finally {
      setSolutionLoading(false);
    }
  };

  const getNextTask = () => {
    if (!project || !task) return null;
    const idx = project.tasks.findIndex((t) => t.id === taskId);
    return idx >= 0 && idx < project.tasks.length - 1 ? project.tasks[idx + 1] : null;
  };

  if (!project || !task) {
    return (
      <DashboardLayout>
        <div className="text-center py-20">
          <h2 className="text-xl font-bold mb-2">Task not found</h2>
          <Link href="/projects" className="text-primary hover:underline">Back to projects</Link>
        </div>
      </DashboardLayout>
    );
  }

  if (task.status === "locked") {
    return (
      <DashboardLayout>
        <div className="text-center py-20">
          <h2 className="text-xl font-bold mb-2">Task Locked</h2>
          <p className="text-text-secondary mb-4">Complete previous tasks to unlock this one.</p>
          <Link href={`/projects/${projectId}`} className="text-primary hover:underline">View roadmap</Link>
        </div>
      </DashboardLayout>
    );
  }

  const language = task.language || detectLanguage(project.techStack);
  const canRevealSolution = task.hintsUsed >= task.hints.length || true;
  const passed = review && (review.status === "pass" || review.score >= 70);
  const nextTask = getNextTask();

  return (
    <DashboardLayout>
      <div className="space-y-4 pt-12 lg:pt-0">
        <div className="flex items-center justify-between gap-4">
          <Link
            href={`/projects/${projectId}`}
            className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary"
          >
            <ArrowLeft className="w-4 h-4" />
            {project.title}
          </Link>
          <div className="flex items-center gap-2">
            <Button
              variant="success"
              onClick={handleSubmit}
              loading={submitting}
              disabled={!code.trim() || task.status === "completed"}
            >
              <Send className="w-4 h-4" />
              Submit Task
            </Button>
            {passed && nextTask && (
              <Link href={`/projects/${projectId}/tasks/${nextTask.id}`}>
                <Button>
                  Next Task
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-[35%_65%] gap-4 min-h-[calc(100vh-180px)]">
          <TaskLearningPanel task={task} onUseHint={handleUseHint} />

          <div className="space-y-4 flex flex-col">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 min-h-[400px]"
            >
              <CodeEditor
                value={code}
                onChange={setCode}
                onSave={handleSave}
                language={language}
                className="h-full min-h-[400px]"
              />
            </motion.div>

            <SolutionPanel
              solution={solution}
              onReveal={handleRevealSolution}
              canReveal={canRevealSolution}
              loading={solutionLoading}
            />

            {(reviewLoading || review) && (
              <ReviewPanel review={review} loading={reviewLoading} />
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
