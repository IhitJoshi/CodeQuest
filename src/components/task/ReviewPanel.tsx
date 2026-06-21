"use client";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { CircularProgress } from "@/components/ui/CircularProgress";
import { cn, getReviewStatusColor } from "@/lib/utils";
import type { CodeReview } from "@/types";
import { motion } from "framer-motion";
import { AlertTriangle, BookOpen, CheckCircle, Lightbulb, XCircle } from "lucide-react";

interface ReviewPanelProps {
  review: CodeReview | null;
  loading?: boolean;
}

export function ReviewPanel({ review, loading }: ReviewPanelProps) {
  if (loading) {
    return (
      <Card>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-12 h-12 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-text-secondary">AI is reviewing your code...</p>
          </div>
        </div>
      </Card>
    );
  }

  if (!review) return null;

  const statusIcon = {
    pass: CheckCircle,
    needs_improvement: AlertTriangle,
    failed: XCircle,
  }[review.status];

  const StatusIcon = statusIcon;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <Card>
        <div className="flex items-center gap-6 mb-6">
          <CircularProgress value={review.score} label="/ 100" />
          <div>
            <div className={cn("flex items-center gap-2 text-lg font-bold capitalize", getReviewStatusColor(review.status))}>
              <StatusIcon className="w-5 h-5" />
              {review.status.replace("_", " ")}
            </div>
            <p className="text-sm text-text-secondary mt-1">
              {review.status === "pass"
                ? "Great work! You can proceed to the next task."
                : review.status === "needs_improvement"
                ? "Almost there! Address the feedback and try again."
                : "Keep learning! Review the suggestions below."}
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <ReviewSection title="Strengths" icon={CheckCircle} items={review.strengths} color="text-success" />
          <ReviewSection title="Issues Found" icon={XCircle} items={review.issues} color="text-error" />
          <ReviewSection title="Recommendations" icon={Lightbulb} items={review.recommendations} color="text-warning" />
          <ReviewSection title="Learning Tips" icon={BookOpen} items={review.learningSuggestions} color="text-primary" />
        </div>
      </Card>
    </motion.div>
  );
}

function ReviewSection({
  title,
  icon: Icon,
  items,
  color,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  items: string[];
  color: string;
}) {
  if (!items.length) return null;
  return (
    <div className="p-4 rounded-xl bg-background-secondary/50 border border-border/30">
      <div className={cn("flex items-center gap-2 mb-3 font-semibold text-sm", color)}>
        <Icon className="w-4 h-4" />
        {title}
      </div>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="text-sm text-text-secondary flex items-start gap-2">
            <span className="text-border mt-1.5">•</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

interface SolutionPanelProps {
  solution: {
    code: string;
    explanation: string;
    bestPractices: string[];
    commonMistakes: string[];
  } | null;
  onReveal: () => void;
  canReveal: boolean;
  loading?: boolean;
}

export function SolutionPanel({ solution, onReveal, canReveal, loading }: SolutionPanelProps) {
  if (!solution) {
    return (
      <Card padding="sm">
        <div className="text-center py-4">
          <p className="text-sm text-text-secondary mb-4">
            Try solving the task before viewing the solution.
          </p>
          <Button
            variant="secondary"
            onClick={onReveal}
            disabled={!canReveal}
            loading={loading}
          >
            {canReveal ? "Show Solution" : "Use all hints first or request solution"}
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <h3 className="font-bold mb-4 flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-primary" />
        Reference Solution
      </h3>
      <div className="p-4 rounded-xl bg-background border border-border/50 mb-4 overflow-x-auto">
        <pre className="text-sm font-mono text-text-primary whitespace-pre-wrap">{solution.code}</pre>
      </div>
      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-bold mb-2">Explanation</h4>
          <p className="text-sm text-text-secondary">{solution.explanation}</p>
        </div>
        <div>
          <h4 className="text-sm font-bold mb-2 text-success">Best Practices</h4>
          <ul className="space-y-1">
            {solution.bestPractices.map((bp, i) => (
              <li key={i} className="text-sm text-text-secondary">• {bp}</li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold mb-2 text-error">Common Mistakes</h4>
          <ul className="space-y-1">
            {solution.commonMistakes.map((cm, i) => (
              <li key={i} className="text-sm text-text-secondary">• {cm}</li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
