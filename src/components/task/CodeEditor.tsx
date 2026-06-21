"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Maximize2, Minimize2, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: string;
  onSave?: (value: string) => void;
  readOnly?: boolean;
  className?: string;
}

export function CodeEditor({
  value,
  onChange,
  language = "javascript",
  onSave,
  readOnly = false,
  className,
}: CodeEditorProps) {
  const [output, setOutput] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const saveTimeout = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleChange = useCallback(
    (val: string | undefined) => {
      const code = val ?? "";
      onChange(code);
      if (onSave) {
        if (saveTimeout.current) clearTimeout(saveTimeout.current);
        saveTimeout.current = setTimeout(() => onSave(code), 3000);
      }
    },
    [onChange, onSave]
  );

  useEffect(() => {
    const handleBlur = () => onSave?.(value);
    window.addEventListener("beforeunload", handleBlur);
    return () => {
      window.removeEventListener("beforeunload", handleBlur);
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
    };
  }, [value, onSave]);

  const runCode = async () => {
    setIsRunning(true);
    setOutput("");
    setError("");

    try {
      if (language === "javascript" || language === "typescript") {
        const logs: string[] = [];
        const customConsole = {
          log: (...args: unknown[]) => logs.push(args.map(String).join(" ")),
          error: (...args: unknown[]) => logs.push("[ERROR] " + args.map(String).join(" ")),
          warn: (...args: unknown[]) => logs.push("[WARN] " + args.map(String).join(" ")),
        };

        const fn = new Function("console", value);
        const result = fn(customConsole);
        if (result !== undefined) logs.push(String(result));
        setOutput(logs.join("\n") || "Code executed successfully (no output)");
      } else if (language === "html") {
        setOutput("HTML preview available in preview panel");
      } else {
        setOutput(`Execution for ${language} is simulated. Review your code structure and submit for AI feedback.`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Runtime error occurred");
    } finally {
      setIsRunning(false);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement && containerRef.current) {
      containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "flex flex-col rounded-2xl border border-border/50 overflow-hidden bg-background-secondary",
        isFullscreen && "fixed inset-0 z-50 rounded-none",
        className
      )}
    >
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/50 bg-card/50">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-error/80" />
          <div className="w-3 h-3 rounded-full bg-warning/80" />
          <div className="w-3 h-3 rounded-full bg-success/80" />
          <span className="ml-2 text-xs text-text-secondary uppercase">{language}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => onChange("")} title="Reset">
            <RotateCcw className="w-4 h-4" />
          </Button>
          <Button variant="secondary" size="sm" onClick={runCode} loading={isRunning}>
            <Play className="w-4 h-4" />
            Run Code
          </Button>
          <Button variant="ghost" size="sm" onClick={toggleFullscreen}>
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      <div className="flex-1 min-h-[400px]">
        <MonacoEditor
          height="100%"
          language={language}
          theme="vs-dark"
          value={value}
          onChange={handleChange}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: "on",
            automaticLayout: true,
            scrollBeyondLastLine: false,
            tabSize: 2,
            wordWrap: "on",
            readOnly,
            autoClosingBrackets: "always",
            formatOnPaste: true,
            formatOnType: true,
          }}
        />
      </div>

      {(output || error) && (
        <div className="border-t border-border/50 max-h-40 overflow-auto">
          <div className="px-4 py-2 bg-card/30 text-xs font-mono text-text-secondary uppercase tracking-wide">
            Output
          </div>
          <pre className={cn("px-4 py-3 text-sm font-mono whitespace-pre-wrap", error ? "text-error" : "text-text-primary")}>
            {error || output}
          </pre>
        </div>
      )}
    </div>
  );
}
