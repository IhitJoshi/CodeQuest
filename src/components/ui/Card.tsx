import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  padding?: "sm" | "md" | "lg";
}

export function Card({ children, className, hover = false, padding = "md" }: CardProps) {
  const paddingClasses = { sm: "p-4", md: "p-6", lg: "p-8" };

  return (
    <motion.div
      whileHover={hover ? { y: -2, transition: { duration: 0.2 } } : undefined}
      className={cn(
        "bg-card rounded-2xl border border-border/50",
        "shadow-lg shadow-black/20",
        paddingClasses[padding],
        hover && "cursor-pointer hover:border-primary/30 hover:shadow-primary/5",
        className
      )}
    >
      {children}
    </motion.div>
  );
}
