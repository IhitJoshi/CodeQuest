"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  ACHIEVEMENTS,
  XP_REWARDS,
  type ActivityItem,
  type CodeReview,
  type Project,
  type TaskData,
  type UserProfile,
} from "@/types";
import { generateId, getLevelFromXp } from "@/lib/utils";

interface AppState {
  user: UserProfile;
  projects: Project[];
  activities: ActivityItem[];
  currentProjectId: string | null;

  setUser: (user: Partial<UserProfile>) => void;
  addXp: (amount: number, reason: string) => void;
  updateStreak: () => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  setCurrentProject: (id: string | null) => void;
  getProject: (id: string) => Project | undefined;
  getCurrentProject: () => Project | undefined;
  updateTask: (projectId: string, taskId: string, updates: Partial<TaskData>) => void;
  saveTaskCode: (projectId: string, taskId: string, code: string) => void;
  useHint: (projectId: string, taskId: string) => void;
  submitTask: (projectId: string, taskId: string, review: CodeReview) => void;
  unlockAchievement: (key: string) => void;
  addActivity: (activity: Omit<ActivityItem, "id" | "timestamp">) => void;
}

const defaultUser: UserProfile = {
  id: "demo-user",
  name: "Developer",
  email: "developer@codequest.ai",
  xp: 0,
  level: 1,
  levelName: "Novice",
  streak: 0,
  achievements: ACHIEVEMENTS.map((a) => ({ ...a, unlocked: false })),
  weakAreas: [],
  strongAreas: [],
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: defaultUser,
      projects: [],
      activities: [],
      currentProjectId: null,

      setUser: (updates) =>
        set((state) => ({ user: { ...state.user, ...updates } })),

      addXp: (amount, reason) => {
        set((state) => {
          const newXp = state.user.xp + amount;
          const levelInfo = getLevelFromXp(newXp);
          const leveledUp = levelInfo.level > state.user.level;
          return {
            user: {
              ...state.user,
              xp: newXp,
              level: levelInfo.level,
              levelName: levelInfo.name,
            },
            activities: leveledUp
              ? [
                  {
                    id: generateId(),
                    type: "achievement" as const,
                    title: `Level Up! ${levelInfo.name}`,
                    description: `You reached level ${levelInfo.level}`,
                    timestamp: new Date().toISOString(),
                    xpGained: amount,
                  },
                  ...state.activities,
                ]
              : state.activities,
          };
        });
        get().addActivity({ type: "review", title: reason, description: `+${amount} XP`, xpGained: amount });
      },

      updateStreak: () => {
        const today = new Date().toDateString();
        const lastActive = localStorage.getItem("codequest-last-active");
        if (lastActive !== today) {
          localStorage.setItem("codequest-last-active", today);
          set((state) => ({
            user: { ...state.user, streak: state.user.streak + 1 },
          }));
          get().addXp(XP_REWARDS.DAILY_STREAK, "Daily streak bonus");
        }
      },

      addProject: (project) =>
        set((state) => ({
          projects: [...state.projects, project],
          currentProjectId: project.id,
        })),

      updateProject: (id, updates) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        })),

      setCurrentProject: (id) => set({ currentProjectId: id }),

      getProject: (id) => get().projects.find((p) => p.id === id),

      getCurrentProject: () => {
        const { currentProjectId, projects } = get();
        return projects.find((p) => p.id === currentProjectId);
      },

      updateTask: (projectId, taskId, updates) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId
              ? {
                  ...p,
                  tasks: p.tasks.map((t) =>
                    t.id === taskId ? { ...t, ...updates } : t
                  ),
                }
              : p
          ),
        })),

      saveTaskCode: (projectId, taskId, code) => {
        get().updateTask(projectId, taskId, { savedCode: code, status: "in_progress" });
      },

      useHint: (projectId, taskId) => {
        const project = get().getProject(projectId);
        const task = project?.tasks.find((t) => t.id === taskId);
        if (task && task.hintsUsed < task.hints.length) {
          get().updateTask(projectId, taskId, { hintsUsed: task.hintsUsed + 1 });
        }
      },

      submitTask: (projectId, taskId, review) => {
        const state = get();
        const project = state.getProject(projectId);
        if (!project) return;

        const taskIndex = project.tasks.findIndex((t) => t.id === taskId);
        const task = project.tasks[taskIndex];
        if (!task) return;

        const passed = review.status === "pass" || review.score >= 70;
        const updatedTasks = [...project.tasks];
        updatedTasks[taskIndex] = { ...task, status: passed ? "completed" : task.status };

        if (passed && taskIndex + 1 < updatedTasks.length) {
          updatedTasks[taskIndex + 1] = {
            ...updatedTasks[taskIndex + 1],
            status: "available",
          };
        }

        const completedCount = updatedTasks.filter((t) => t.status === "completed").length;
        const progress = Math.round((completedCount / updatedTasks.length) * 100);
        const allComplete = completedCount === updatedTasks.length;

        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === projectId
              ? {
                  ...p,
                  tasks: updatedTasks,
                  progress,
                  status: allComplete ? "completed" : p.status,
                  currentTaskId: passed && taskIndex + 1 < updatedTasks.length
                    ? updatedTasks[taskIndex + 1].id
                    : p.currentTaskId,
                }
              : p
          ),
        }));

        get().addXp(XP_REWARDS.TASK_COMPLETION, `Completed: ${task.title}`);
        if (passed) get().addXp(XP_REWARDS.PASS_REVIEW, "Passed code review");
        if (review.score === 100) {
          get().addXp(XP_REWARDS.PERFECT_SCORE, "Perfect score!");
          get().unlockAchievement("perfect_score");
        }
        if (allComplete) {
          get().addXp(XP_REWARDS.PROJECT_COMPLETION, `Completed project: ${project.title}`);
          get().unlockAchievement("first_project");
        }

        get().addActivity({
          type: "task_completed",
          title: task.title,
          description: `Score: ${review.score}/100 - ${review.status.replace("_", " ")}`,
          xpGained: XP_REWARDS.TASK_COMPLETION,
        });

        if (task.taskNumber === 1) get().unlockAchievement("first_component");
      },

      unlockAchievement: (key) =>
        set((state) => {
          const alreadyUnlocked = state.user.achievements.some(
            (a) => a.key === key && a.unlocked
          );
          if (alreadyUnlocked) return state;

          return {
            user: {
              ...state.user,
              achievements: state.user.achievements.map((a) =>
                a.key === key
                  ? { ...a, unlocked: true, unlockedAt: new Date().toISOString() }
                  : a
              ),
            },
            activities: [
              {
                id: generateId(),
                type: "achievement" as const,
                title: "Achievement Unlocked!",
                description: ACHIEVEMENTS.find((a) => a.key === key)?.title || key,
                timestamp: new Date().toISOString(),
              },
              ...state.activities,
            ],
          };
        }),

      addActivity: (activity) =>
        set((state) => ({
          activities: [
            {
              ...activity,
              id: generateId(),
              timestamp: new Date().toISOString(),
            },
            ...state.activities.slice(0, 49),
          ],
        })),
    }),
    { name: "codequest-storage" }
  )
);
