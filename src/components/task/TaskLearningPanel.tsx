"use client";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn, getDifficultyColor } from "@/lib/utils";
import type { TaskData } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Clock, Lightbulb, Lock } from "lucide-react";
import { useState } from "react";

interface HintPanelProps {
  task: TaskData;
  onUseHint: () => void;
}

export function HintPanel({ task, onUseHint }: HintPanelProps) {
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <Card padding="sm">
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb className="w-5 h-5 text-warning" />
        <h3 className="font-bold">Hints</h3>
        <span className="text-xs text-text-secondary ml-auto">
          {task.hintsUsed}/{task.hints.length} used
        </span>
      </div>

      <div className="space-y-2">
        {task.hints.map((hint, index) => {
          const unlocked = index < task.hintsUsed;
          const canUnlock = index === task.hintsUsed;
          const isExpanded = expanded === index;

          return (
            <div key={index} className="border border-border/50 rounded-xl overflow-hidden">
              <button
                onClick={() => {
                  if (unlocked) setExpanded(isExpanded ? null : index);
                  else if (canUnlock) onUseHint();
                }}
                disabled={!unlocked && !canUnlock}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors",
                  unlocked ? "hover:bg-background-secondary/50" : canUnlock ? "hover:bg-primary/5 cursor-pointer" : "opacity-50 cursor-not-allowed"
                )}
              >
                {unlocked ? (
                  <Lightbulb className="w-4 h-4 text-warning shrink-0" />
                ) : canUnlock ? (
                  <Lightbulb className="w-4 h-4 text-primary shrink-0" />
                ) : (
                  <Lock className="w-4 h-4 text-text-secondary shrink-0" />
                )}
                <span className="text-sm font-medium flex-1">
                  {unlocked ? `Hint ${index + 1}` : canUnlock ? `Unlock Hint ${index + 1}` : `Hint ${index + 1} (Locked)`}
                </span>
                {unlocked && (
                  <ChevronDown className={cn("w-4 h-4 transition-transform", isExpanded && "rotate-180")} />
                )}
              </button>

              <AnimatePresence>
                {unlocked && isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <p className="px-4 pb-3 text-sm text-text-secondary leading-relaxed">{hint}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

interface TaskLearningPanelProps {
  task: TaskData;
  onUseHint: () => void;
}

export function TaskLearningPanel({ task, onUseHint }: TaskLearningPanelProps) {
  return (
    <div className="space-y-4 overflow-y-auto max-h-[calc(100vh-120px)]">
      <Card>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="text-sm text-primary font-semibold mb-1">Task {task.taskNumber}</p>
            <h2 className="text-xl font-bold">{task.title}</h2>
          </div>
          <span className={cn("px-3 py-1 rounded-lg text-xs font-semibold border capitalize shrink-0", getDifficultyColor(task.difficulty))}>
            {task.difficulty}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm text-text-secondary mb-4">
          <Clock className="w-4 h-4" />
          {task.estimatedTime}
        </div>

        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-bold text-text-secondary uppercase tracking-wide mb-2">Objective</h4>
            <p className="text-sm leading-relaxed">{task.objective}</p>
          </div>

          <div>
            <h4 className="text-sm font-bold text-text-secondary uppercase tracking-wide mb-2">Requirements</h4>
            <ul className="space-y-2">
              {task.requirements.map((req, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  {req}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-text-secondary uppercase tracking-wide mb-2">Expected Outcome</h4>
            <p className="text-sm leading-relaxed">{task.expectedOutcome}</p>
          </div>

          <div>
            <h4 className="text-sm font-bold text-text-secondary uppercase tracking-wide mb-2">Learning Concepts</h4>
            <div className="flex flex-wrap gap-2">
              {task.learningConcepts.map((concept) => (
                <span key={concept} className="px-3 py-1 rounded-lg bg-primary/10 text-primary text-xs font-medium">
                  {concept}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <HintPanel task={task} onUseHint={onUseHint} />
    </div>
  );
}
