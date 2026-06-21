"use client";

import { cn } from "@/lib/utils";
import { useAppStore } from "@/lib/store";
import { getLevelFromXp } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  FolderKanban,
  Code2,
  Trophy,
  User,
  Settings,
  Zap,
  X,
  Menu,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/achievements", label: "Achievements", icon: Trophy },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, getCurrentProject } = useAppStore();
  const currentProject = getCurrentProject();
  const levelInfo = getLevelFromXp(user.xp);

  const currentTask = currentProject?.tasks.find(
    (t) => t.status === "available" || t.status === "in_progress"
  );

  const NavContent = () => (
    <>
      <div className="p-6 border-b border-border/50">
        <Link href="/dashboard" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <Code2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">CodeQuest</h1>
            <p className="text-xs text-text-secondary">AI Learning Platform</p>
          </div>
        </Link>
      </div>

      <div className="p-4 mx-4 mt-4 rounded-xl bg-background-secondary/50 border border-border/30">
        <div className="flex items-center gap-2 mb-2">
          <Zap className="w-4 h-4 text-primary" />
          <span className="text-sm font-semibold">Level {levelInfo.level}</span>
          <span className="text-xs text-text-secondary ml-auto">{levelInfo.name}</span>
        </div>
        <div className="h-1.5 bg-background rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${levelInfo.progress}%` }}
          />
        </div>
        <p className="text-xs text-text-secondary mt-1.5">{user.xp} XP</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                active
                  ? "bg-primary/15 text-primary border border-primary/20"
                  : "text-text-secondary hover:text-text-primary hover:bg-background-secondary"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </Link>
          );
        })}

        {currentTask && currentProject && (
          <Link
            href={`/projects/${currentProject.id}/tasks/${currentTask.id}`}
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 px-4 py-2.5 mt-4 rounded-xl text-sm font-medium bg-primary-secondary/10 text-primary-secondary border border-primary-secondary/20 hover:bg-primary-secondary/20 transition-all"
          >
            <Code2 className="w-5 h-5" />
            <div className="min-w-0">
              <p className="truncate">Current Task</p>
              <p className="text-xs opacity-70 truncate">{currentTask.title}</p>
            </div>
          </Link>
        )}
      </nav>
    </>
  );

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-card border border-border"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      <aside className="hidden lg:flex fixed left-0 top-0 h-full w-[280px] bg-background-secondary border-r border-border/50 flex-col z-40">
        <NavContent />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 bg-black/60 z-40"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25 }}
              className="lg:hidden fixed left-0 top-0 h-full w-[280px] bg-background-secondary border-r border-border/50 flex flex-col z-50"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-background"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
              <NavContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
