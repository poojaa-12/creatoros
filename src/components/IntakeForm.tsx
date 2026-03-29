"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import { GenerateInput } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { Loader2, Sparkles, Brain } from "lucide-react";

const TONES = ["Conversational", "Educational", "Inspirational", "Analytical", "Humorous", "Direct"];
const MEMORY_KEY = "creatoros:brand_brain";

const DEFAULT_FORM = {
  niche: "",
  target_audience: "",
  goals: "",
  tone: "Conversational",
  content_sample: "",
};

function loadMemory() {
  if (typeof window === "undefined") return DEFAULT_FORM;
  try {
    const raw = localStorage.getItem(MEMORY_KEY);
    if (raw) return { ...DEFAULT_FORM, ...JSON.parse(raw) };
  } catch {}
  return DEFAULT_FORM;
}

export function IntakeForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [hasMemory, setHasMemory] = useState(false);
  const [form, setForm] = useState(DEFAULT_FORM);

  // Load brand memory on mount
  useEffect(() => {
    const saved = loadMemory();
    if (saved.niche || saved.target_audience) {
      setForm(saved);
      setHasMemory(true);
    }
  }, []);

  function set(field: string, value: string) {
    const updated = { ...form, [field]: value };
    setForm(updated);
    // Save brand memory automatically
    try { localStorage.setItem(MEMORY_KEY, JSON.stringify(updated)); } catch {}
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;

    const idempotency_key = uuidv4();
    const payload: GenerateInput = {
      ...form,
      idempotency_key,
      content_sample: form.content_sample || undefined,
    };

    // Save to sessionStorage so /generate page can read it
    sessionStorage.setItem("creator_input", JSON.stringify(payload));
    sessionStorage.setItem("idempotency_key", idempotency_key);

    setLoading(true);
    router.push(`/generate?key=${idempotency_key}`);
  }

  const isValid = form.niche.trim() && form.target_audience.trim() && form.goals.trim();

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Brand memory indicator */}
      {hasMemory && (
        <div className="flex items-center gap-2 rounded-lg bg-violet-500/10 border border-violet-500/20 px-3 py-2">
          <Brain className="h-3.5 w-3.5 text-violet-400 shrink-0" />
          <span className="text-xs text-violet-300">
            Brand memory loaded — your last profile is pre-filled
          </span>
        </div>
      )}
      {/* Niche */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-1.5">
          Your niche <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={form.niche}
          onChange={(e) => set("niche", e.target.value)}
          placeholder="e.g. Indie hacker building in public, UX design for SaaS"
          maxLength={200}
          required
          className={inputClass}
        />
      </div>

      {/* Target audience */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-1.5">
          Target audience <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={form.target_audience}
          onChange={(e) => set("target_audience", e.target.value)}
          placeholder="e.g. Early-stage founders, design students, marketers at B2B companies"
          maxLength={300}
          required
          className={inputClass}
        />
      </div>

      {/* Goals */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-1.5">
          Content goals <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={form.goals}
          onChange={(e) => set("goals", e.target.value)}
          placeholder="e.g. Build an audience of 10k, sell my course, attract freelance clients"
          maxLength={300}
          required
          className={inputClass}
        />
      </div>

      {/* Tone */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Brand tone
        </label>
        <div className="flex flex-wrap gap-2">
          {TONES.map((tone) => (
            <button
              key={tone}
              type="button"
              onClick={() => set("tone", tone)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium border transition-all",
                form.tone === tone
                  ? "border-violet-500 bg-violet-500/20 text-violet-300"
                  : "border-border bg-muted/30 text-muted-foreground hover:border-muted-foreground"
              )}
            >
              {tone}
            </button>
          ))}
        </div>
      </div>

      {/* Content sample */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-1.5">
          Content sample{" "}
          <span className="text-muted-foreground font-normal">(optional)</span>
        </label>
        <textarea
          value={form.content_sample}
          onChange={(e) => set("content_sample", e.target.value)}
          placeholder="Paste a few of your best posts, a bio, or any content that shows your voice…"
          rows={4}
          maxLength={15000}
          className={cn(inputClass, "resize-none")}
        />
        {form.content_sample.length > 0 && (
          <p className="mt-1 text-xs text-muted-foreground">
            {form.content_sample.split(/\s+/).filter(Boolean).length} words
            {form.content_sample.split(/\s+/).filter(Boolean).length > 2000 &&
              " — will be truncated to 2,000"}
          </p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={!isValid || loading}
        className={cn(
          "w-full flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold transition-all",
          isValid && !loading
            ? "bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-500/20"
            : "bg-muted text-muted-foreground cursor-not-allowed"
        )}
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Building your strategy…
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Generate Content Strategy
          </>
        )}
      </button>
    </form>
  );
}

const inputClass =
  "w-full rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all";
