"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { StepIndicator, StepStatus } from "@/components/StepIndicator";
import { PillarCard, PillarCardSkeleton } from "@/components/PillarCard";
import { MiroLink } from "@/components/MiroLink";
import { Pillar, Strategy, GenerateInput } from "@/lib/schema";
import { ArrowLeft, Copy, Check } from "lucide-react";

const INITIAL_STEPS = [
  { label: "Analyzing your brand", status: "pending" as StepStatus },
  { label: "Building content pillars", status: "pending" as StepStatus },
  { label: "Creating Miro board", status: "pending" as StepStatus },
];

export default function GeneratePage() {
  const router = useRouter();
  const [steps, setSteps] = useState(INITIAL_STEPS);
  const [pillars, setPillars] = useState<Pillar[]>([]);
  const [miroUrl, setMiroUrl] = useState<string>("");
  const [miroError, setMiroError] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [strategy, setStrategy] = useState<Strategy | null>(null);
  const [jsonCopied, setJsonCopied] = useState(false);
  const started = useRef(false);

  function updateStep(index: number, status: StepStatus) {
    setSteps((prev) =>
      prev.map((s, i) => (i === index ? { ...s, status } : s))
    );
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const raw = sessionStorage.getItem("creator_input");
    if (!raw) {
      router.push("/");
      return;
    }

    const input: GenerateInput = JSON.parse(raw);
    runGeneration(input);
  }, []);

  async function runGeneration(input: GenerateInput) {
    // Step 1: analyzing
    updateStep(0, "active");

    let res: Response;
    try {
      res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
    } catch {
      setError("Network error. Please check your connection and try again.");
      updateStep(0, "error");
      return;
    }

    if (!res.ok || !res.body) {
      setError("Server error. Please try again.");
      updateStep(0, "error");
      return;
    }

    updateStep(0, "done");

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // Parse SSE events from buffer
      const events = buffer.split("\n\n");
      buffer = events.pop() ?? "";

      for (const eventBlock of events) {
        const lines = eventBlock.split("\n");
        let eventName = "message";
        let dataStr = "";

        for (const line of lines) {
          if (line.startsWith("event: ")) eventName = line.slice(7).trim();
          if (line.startsWith("data: ")) dataStr = line.slice(6).trim();
        }

        if (!dataStr) continue;

        try {
          const data = JSON.parse(dataStr);

          if (eventName === "reset") {
            // Model fallback triggered — clear partial state and retry
            setPillars([]);
          }

          if (eventName === "step") {
            const stepIndex = data.step - 1;
            updateStep(stepIndex, data.status);
          }

          if (eventName === "pillar") {
            setPillars((prev) => [...prev, data.pillar as Pillar]);
          }

          if (eventName === "complete") {
            setStrategy(data.strategy);
            sessionStorage.removeItem("creator_input");
            sessionStorage.removeItem("idempotency_key");

            // Create Miro board client-side (browser IP bypasses server WAF block)
            if (process.env.NEXT_PUBLIC_MIRO_ACCESS_TOKEN) {
              updateStep(2, "active");
              try {
                const { createStrategyBoardClient } = await import("@/lib/miro-client");
                const url = await createStrategyBoardClient(data.strategy);
                setMiroUrl(url);
                updateStep(2, "done");
              } catch (e) {
                console.error("Miro client error:", e);
                const msg = String(e);
                updateStep(2, "error");
                setMiroError(
                  msg.includes("Creating more boards is not allowed")
                    ? "Miro board limit reached. Delete old boards at miro.com/app/dashboard and try again."
                    : "Miro board creation failed. Your strategy is saved below."
                );
              }
            } else {
              updateStep(2, "skipped");
            }
          }

          if (eventName === "miroError") {
            setMiroError(data.message);
          }

          if (eventName === "error") {
            setError(data.message);
            updateStep(0, "error");
          }
        } catch {
          // Ignore parse errors on partial chunks
        }
      }
    }
  }

  async function copyJson() {
    if (!strategy) return;
    await navigator.clipboard.writeText(JSON.stringify(strategy, null, 2));
    setJsonCopied(true);
    setTimeout(() => setJsonCopied(false), 2000);
  }

  const isDone = steps.every(
    (s) => s.status === "done" || s.status === "skipped" || s.status === "error"
  );

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-4 py-12">
        {/* Back button */}
        <button
          onClick={() => router.push("/")}
          className="mb-8 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          New strategy
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8">
          {/* Left: steps + Miro link */}
          <div className="space-y-6">
            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="text-sm font-semibold text-foreground mb-4">
                Progress
              </h2>
              <StepIndicator steps={steps} />
            </div>

            {miroUrl && <MiroLink url={miroUrl} />}

            {miroError && !miroUrl && (
              <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 px-4 py-3 text-xs text-yellow-400 leading-relaxed">
                ⚠️ {miroError}
              </div>
            )}

            {strategy && (
              <button
                onClick={copyJson}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
              >
                {jsonCopied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy strategy JSON
                  </>
                )}
              </button>
            )}
          </div>

          {/* Right: pillar cards */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h1 className="text-xl font-bold text-foreground">
                Your Content Strategy
              </h1>
              {pillars.length > 0 && (
                <span className="text-xs text-muted-foreground">
                  {pillars.length} pillar{pillars.length !== 1 ? "s" : ""}
                </span>
              )}
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                {error}
              </div>
            )}

            {!error && pillars.length === 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <PillarCardSkeleton />
                <PillarCardSkeleton />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {pillars.map((pillar, i) => (
                <PillarCard key={i} pillar={pillar} index={i} />
              ))}
            </div>

            {isDone && pillars.length === 0 && !error && (
              <p className="text-sm text-muted-foreground">
                No pillars received. Try regenerating.
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
