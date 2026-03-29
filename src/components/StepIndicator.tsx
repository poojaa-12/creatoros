"use client";

import { Check, Loader2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

export type StepStatus = "pending" | "active" | "done" | "error" | "skipped";

interface Step {
  label: string;
  status: StepStatus;
}

interface StepIndicatorProps {
  steps: Step[];
}

export function StepIndicator({ steps }: StepIndicatorProps) {
  return (
    <div className="flex flex-col gap-3">
      {steps.map((step, i) => (
        <div key={i} className="flex items-center gap-3">
          <div
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-sm font-medium transition-all duration-300",
              step.status === "done" &&
                "border-emerald-500 bg-emerald-500/20 text-emerald-400",
              step.status === "active" &&
                "border-violet-500 bg-violet-500/20 text-violet-400",
              step.status === "error" &&
                "border-red-500 bg-red-500/20 text-red-400",
              step.status === "pending" &&
                "border-border bg-muted/30 text-muted-foreground",
              step.status === "skipped" &&
                "border-border bg-muted/30 text-muted-foreground"
            )}
          >
            {step.status === "done" && <Check className="h-4 w-4" />}
            {step.status === "active" && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            {(step.status === "pending" ||
              step.status === "error" ||
              step.status === "skipped") && (
              <Circle className="h-3 w-3 fill-current" />
            )}
          </div>
          <span
            className={cn(
              "text-sm transition-colors duration-300",
              step.status === "done" && "text-emerald-400",
              step.status === "active" && "font-medium text-foreground",
              step.status === "error" && "text-red-400",
              step.status === "pending" && "text-muted-foreground",
              step.status === "skipped" && "text-muted-foreground"
            )}
          >
            {step.label}
            {step.status === "skipped" && " (add Miro key to enable)"}
          </span>
        </div>
      ))}
    </div>
  );
}
