export type ExperienceLevel = "beginner" | "intermediate" | "advanced";
export type TaskDifficulty = "beginner" | "intermediate" | "advanced";
export type TaskStatus = "locked" | "available" | "in_progress" | "completed";
export type ReviewStatus = "pass" | "needs_improvement" | "failed";
export type ProjectStatus = "active" | "completed" | "archived";

export interface TaskData {
  id: string;
  taskNumber: number;
  title: string;
  objective: string;
  requirements: string[];
  expectedOutcome: string;
  learningConcepts: string[];
  difficulty: TaskDifficulty;
  estimatedTime: string;
  hints: string[];
  solution?: TaskSolution;
  starterCode?: string;
  status: TaskStatus;
  hintsUsed: number;
  savedCode?: string;
  language?: string;
}

export interface TaskSolution {
  code: string;
  explanation: string;
  bestPractices: string[];
  commonMistakes: string[];
}

export interface CodeReview {
  score: number;
  status: ReviewStatus;
  strengths: string[];
  issues: string[];
  recommendations: string[];
  learningSuggestions: string[];
}

export interface Project {
  id: string;
  title: string;
  description: string;
  techStack: string;
  experienceLevel: ExperienceLevel;
  status: ProjectStatus;
  progress: number;
  tasks: TaskData[];
  createdAt: string;
  currentTaskId?: string;
}

export interface Achievement {
  id: string;
  key: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  xp: number;
  level: number;
  levelName: string;
  streak: number;
  achievements: Achievement[];
  weakAreas: string[];
  strongAreas: string[];
}

export interface ActivityItem {
  id: string;
  type: "task_completed" | "project_started" | "achievement" | "review";
  title: string;
  description: string;
  timestamp: string;
  xpGained?: number;
}

export interface ScopeValidationResult {
  valid: boolean;
  message: string;
  reason?: string;
}

export interface RoadmapTask {
  taskNumber: number;
  title: string;
  objective: string;
  difficulty: TaskDifficulty;
  estimatedTime: string;
}

export const LEVELS = [
  { level: 1, name: "Novice", xpRequired: 0 },
  { level: 2, name: "Explorer", xpRequired: 500 },
  { level: 3, name: "Builder", xpRequired: 1500 },
  { level: 4, name: "Developer", xpRequired: 3500 },
  { level: 5, name: "Engineer", xpRequired: 7000 },
  { level: 6, name: "Architect", xpRequired: 12000 },
  { level: 7, name: "Master Builder", xpRequired: 20000 },
] as const;

export const XP_REWARDS = {
  TASK_COMPLETION: 50,
  PASS_REVIEW: 25,
  PERFECT_SCORE: 50,
  DAILY_STREAK: 20,
  PROJECT_COMPLETION: 500,
} as const;

export const ACHIEVEMENTS: Omit<Achievement, "unlocked" | "unlockedAt">[] = [
  { id: "1", key: "first_component", title: "First Component", description: "Created your first component", icon: "component" },
  { id: "2", key: "first_api", title: "First API Integration", description: "Integrated your first API", icon: "api" },
  { id: "3", key: "first_database", title: "First Database", description: "Connected to a database", icon: "database" },
  { id: "4", key: "first_auth", title: "First Authentication", description: "Implemented authentication", icon: "auth" },
  { id: "5", key: "first_project", title: "Completed First Project", description: "Finished your first project", icon: "trophy" },
  { id: "6", key: "streak_7", title: "7 Day Streak", description: "Maintained a 7-day learning streak", icon: "flame" },
  { id: "7", key: "streak_30", title: "30 Day Streak", description: "Maintained a 30-day learning streak", icon: "flame" },
  { id: "8", key: "tasks_100", title: "100 Tasks Completed", description: "Completed 100 coding tasks", icon: "star" },
  { id: "9", key: "perfect_score", title: "Perfect Review Score", description: "Achieved a perfect review score", icon: "target" },
];
