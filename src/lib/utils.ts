import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { LEVELS, type TaskDifficulty } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getLevelFromXp(xp: number) {
  type Level = (typeof LEVELS)[number];
  let current: Level = LEVELS[0];
  for (const level of LEVELS) {
    if (xp >= level.xpRequired) current = level;
  }
  const nextLevel = LEVELS.find((l) => l.level === current.level + 1);
  const xpForNext = nextLevel ? nextLevel.xpRequired - current.xpRequired : 1;
  const xpInLevel = xp - current.xpRequired;
  const progress = nextLevel ? Math.min(100, (xpInLevel / xpForNext) * 100) : 100;
  return { ...current, progress, xpToNext: nextLevel ? nextLevel.xpRequired - xp : 0 };
}

export function getDifficultyColor(difficulty: TaskDifficulty) {
  switch (difficulty) {
    case "beginner":
      return "text-success bg-success/10 border-success/30";
    case "intermediate":
      return "text-warning bg-warning/10 border-warning/30";
    case "advanced":
      return "text-error bg-error/10 border-error/30";
  }
}

export function getReviewStatusColor(status: string) {
  switch (status) {
    case "pass":
      return "text-success";
    case "needs_improvement":
      return "text-warning";
    case "failed":
      return "text-error";
    default:
      return "text-secondary";
  }
}

export function formatRelativeTime(date: string) {
  const now = new Date();
  const then = new Date(date);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return then.toLocaleDateString();
}

export function detectLanguage(techStack: string): string {
  const stack = techStack.toLowerCase();
  if (stack.includes("typescript") || stack.includes("tsx")) return "typescript";
  if (stack.includes("react")) return "javascript";
  if (stack.includes("python")) return "python";
  if (stack.includes("java")) return "java";
  if (stack.includes("html")) return "html";
  if (stack.includes("css")) return "css";
  return "javascript";
}

export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
