"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { motion } from "framer-motion";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <motion.main
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="lg:ml-[280px] min-h-screen"
      >
        <div className="max-w-[1200px] mx-auto p-3 sm:p-4 lg:p-6">{children}</div>
      </motion.main>
    </div>
  );
}
