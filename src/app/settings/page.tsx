"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/lib/store";
import { Settings } from "lucide-react";

export default function SettingsPage() {
  const { setUser } = useAppStore();

  const handleReset = () => {
    if (confirm("Are you sure you want to reset all progress? This cannot be undone.")) {
      localStorage.removeItem("codequest-storage");
      localStorage.removeItem("codequest-last-active");
      window.location.reload();
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 pt-12 lg:pt-0 max-w-2xl">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Settings</h1>
          <p className="text-text-secondary">Manage your account and preferences</p>
        </div>

        <Card>
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Profile Settings
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Display Name</label>
              <input
                type="text"
                defaultValue="Developer"
                onChange={(e) => setUser({ name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-background-secondary border border-border/50 focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="font-bold mb-4">Environment</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-text-secondary">AI Provider</span>
              <span>Google Gemini</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Editor</span>
              <span>Monaco Editor</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Storage</span>
              <span>Local (Browser)</span>
            </div>
          </div>
          <p className="text-xs text-text-secondary mt-4">
            Configure GEMINI_API_KEY in .env for live AI features. Without it, mock responses are used.
          </p>
        </Card>

        <Card className="border-error/30">
          <h3 className="font-bold mb-2 text-error">Danger Zone</h3>
          <p className="text-sm text-text-secondary mb-4">
            Reset all progress, projects, XP, and achievements.
          </p>
          <Button variant="danger" onClick={handleReset}>
            Reset All Progress
          </Button>
        </Card>
      </div>
    </DashboardLayout>
  );
}
