"use client";

import { Button } from "@/components/ui/Button";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Brain, Code2, Sparkles, Target } from "lucide-react";
import Link from "next/link";

const features = [
  {
    icon: Target,
    title: "Step-by-Step Tasks",
    description: "Break projects into 20-30 guided tasks. Never get overwhelmed by AI-generated code dumps.",
  },
  {
    icon: Brain,
    title: "AI Mentor, Not Generator",
    description: "Get hints, reviews, and explanations — but you write the code. Become an independent developer.",
  },
  {
    icon: BookOpen,
    title: "Progressive Learning",
    description: "Unlock hints gradually, earn XP, level up, and track your growth across concepts.",
  },
  {
    icon: Sparkles,
    title: "Real Projects",
    description: "Build todo apps, expense trackers, blogs, and more — skills that transfer to real work.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Code2 className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl">CodeQuest AI</span>
          </div>
          <Link href="/dashboard">
            <Button variant="secondary">Open Dashboard</Button>
          </Link>
        </div>
      </header>

      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-20 lg:py-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            AI should teach developers how to build software
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            Learn to Build Software,{" "}
            <span className="text-primary">Not Copy It</span>
          </h1>
          <p className="text-lg text-text-secondary mb-8 max-w-2xl mx-auto">
            CodeQuest AI guides you through real projects one task at a time.
            Write your own code, get mentor feedback, and become an independent developer.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/projects/new">
              <Button size="lg" className="w-full sm:w-auto">
                Start Learning
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                View Dashboard
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-6 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-colors"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-bold mb-2">{feature.title}</h3>
              <p className="text-sm text-text-secondary">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="border-t border-border/50 bg-background-secondary/30">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 text-center">
          <h2 className="text-2xl font-bold mb-4">Ready to become a better developer?</h2>
          <p className="text-text-secondary mb-6">Create better developers, not better AI dependency.</p>
          <Link href="/projects/new">
            <Button size="lg">
              Create Your First Project
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
