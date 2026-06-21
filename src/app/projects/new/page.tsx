"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/lib/store";
import { generateId } from "@/lib/utils";
import type { ExperienceLevel, Project } from "@/types";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const TECH_STACKS = [
  "React + JavaScript",
  "React + TypeScript",
  "Next.js + TypeScript",
  "Vue + JavaScript",
  "HTML + CSS + JavaScript",
  "Python",
  "Node.js + Express",
];

export default function NewProjectPage() {
  const router = useRouter();
  const { addProject } = useAppStore();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    projectIdea: "",
    techStack: "React + JavaScript",
    level: "beginner" as ExperienceLevel,
    description: "",
  });

  const handleValidate = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/ai/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectIdea: form.projectIdea,
          techStack: form.techStack,
          level: form.level,
        }),
      });
      const data = await res.json();
      if (!data.valid) {
        setError(data.message);
        return;
      }
      setStep(2);
    } catch {
      setError("Failed to validate project. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/ai/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      const project: Project = {
        id: generateId(),
        title: form.projectIdea,
        description: form.description || form.projectIdea,
        techStack: form.techStack,
        experienceLevel: form.level,
        status: "active",
        progress: 0,
        tasks: data.project.tasks,
        createdAt: new Date().toISOString(),
        currentTaskId: data.project.tasks[0]?.id,
      };

      addProject(project);
      router.push(`/projects/${project.id}`);
    } catch {
      setError("Failed to generate roadmap. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6 pt-12 lg:pt-0">
        <Link href="/projects" className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary">
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>

        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">Create New Project</h1>
          <p className="text-text-secondary">Tell us what you want to build and we&apos;ll guide you step-by-step</p>
        </div>

        <div className="flex gap-2 mb-6">
          {[1, 2].map((s) => (
            <div
              key={s}
              className={`h-1.5 flex-1 rounded-full transition-colors ${step >= s ? "bg-primary" : "bg-border"}`}
            />
          ))}
        </div>

        <Card>
          {step === 1 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold mb-2">Project Idea</label>
                <input
                  type="text"
                  value={form.projectIdea}
                  onChange={(e) => setForm({ ...form, projectIdea: e.target.value })}
                  placeholder="e.g., Expense Tracker, Todo App, Portfolio Website"
                  className="w-full px-4 py-3 rounded-xl bg-background-secondary border border-border/50 focus:border-primary focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Tech Stack</label>
                <select
                  value={form.techStack}
                  onChange={(e) => setForm({ ...form, techStack: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-background-secondary border border-border/50 focus:border-primary focus:outline-none"
                >
                  {TECH_STACKS.map((stack) => (
                    <option key={stack} value={stack}>{stack}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Experience Level</label>
                <div className="grid grid-cols-3 gap-3">
                  {(["beginner", "intermediate", "advanced"] as const).map((level) => (
                    <button
                      key={level}
                      onClick={() => setForm({ ...form, level })}
                      className={`px-4 py-3 rounded-xl border text-sm font-medium capitalize transition-all ${
                        form.level === level
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border/50 hover:border-border"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="p-4 rounded-xl bg-error/10 border border-error/30 text-sm text-error">
                  {error}
                </div>
              )}

              <Button
                onClick={handleValidate}
                disabled={!form.projectIdea.trim() || loading}
                loading={loading}
                className="w-full"
              >
                Validate & Continue
                <ArrowRight className="w-4 h-4" />
              </Button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
              <div className="p-4 rounded-xl bg-success/10 border border-success/30">
                <p className="text-sm text-success font-medium">
                  ✓ Project validated! Ready to generate your learning roadmap.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Project</span>
                  <span className="font-medium">{form.projectIdea}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Tech Stack</span>
                  <span className="font-medium">{form.techStack}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Level</span>
                  <span className="font-medium capitalize">{form.level}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Description (optional)</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Any specific features you want to include?"
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl bg-background-secondary border border-border/50 focus:border-primary focus:outline-none resize-none"
                />
              </div>

              {error && (
                <div className="p-4 rounded-xl bg-error/10 border border-error/30 text-sm text-error">
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep(1)} className="flex-1">
                  Back
                </Button>
                <Button onClick={handleCreate} disabled={loading} loading={loading} className="flex-1">
                  {loading ? "Generating Roadmap..." : "Generate Roadmap"}
                  {!loading && <ArrowRight className="w-4 h-4" />}
                </Button>
              </div>

              {loading && (
                <p className="text-sm text-text-secondary text-center flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  AI is creating your personalized learning path...
                </p>
              )}
            </motion.div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
