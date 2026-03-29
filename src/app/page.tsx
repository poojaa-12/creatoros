import { IntakeForm } from "@/components/IntakeForm";
import { Sparkles, Zap, Layout, Bot } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 py-12">

        {/* Badge */}
        <div className="mb-8 flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1.5 text-xs font-medium text-violet-300">
            <Sparkles className="h-3.5 w-3.5" />
            LovHack Season 2 · Creators & Digital Communities
          </div>
        </div>

        {/* Hero */}
        <div className="mb-10 text-center">
          <h1 className="text-5xl font-bold tracking-tight text-foreground mb-4 leading-tight">
            Creator<span className="text-violet-400">OS</span>
          </h1>
          <p className="text-xl text-foreground/80 font-medium mb-3">
            Your content strategy, built in 2 minutes.
          </p>
          <p className="text-base text-muted-foreground max-w-md mx-auto leading-relaxed">
            ChatGPT tells you what to post.<br />
            CreatorOS <span className="text-foreground/80 font-medium">builds the plan.</span>
          </p>
        </div>

        {/* How it works */}
        <div className="mb-10 grid grid-cols-3 gap-3">
          {[
            {
              icon: <Zap className="h-4 w-4" />,
              title: "Live AI Streaming",
              desc: "Watch your strategy generate word by word",
            },
            {
              icon: <Layout className="h-4 w-4" />,
              title: "Auto Miro Board",
              desc: "Color-coded pillars and post ideas built instantly",
            },
            {
              icon: <Bot className="h-4 w-4" />,
              title: "AI Content Coach",
              desc: "Chat inside each idea to develop it further",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-border bg-card/50 p-4 text-center"
            >
              <div className="mb-2 flex justify-center">
                <div className="rounded-lg bg-violet-500/15 p-2 text-violet-400">
                  {f.icon}
                </div>
              </div>
              <p className="text-xs font-semibold text-foreground mb-1">{f.title}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Flow preview */}
        <div className="mb-10 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          {["Fill your brief", "AI streams strategy", "Pillars appear", "Miro board opens"].map(
            (step, i, arr) => (
              <div key={step} className="flex items-center gap-2">
                <span className="rounded-full bg-muted/50 border border-border px-2.5 py-1">
                  {step}
                </span>
                {i < arr.length - 1 && <span className="text-muted-foreground/40">→</span>}
              </div>
            )
          )}
        </div>

        {/* Form card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl shadow-black/20">
          <div className="mb-6 flex items-start justify-between">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Brand Brain</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Tell us about your creator identity
              </p>
            </div>
            <span className="text-xs text-muted-foreground bg-muted/40 border border-border rounded-full px-2.5 py-1">
              ~2 min
            </span>
          </div>
          <IntakeForm />
        </div>

        {/* Footer */}
        <div className="mt-8 flex flex-col items-center gap-2">
          <p className="text-xs text-muted-foreground">
            Powered by{" "}
            <span className="text-foreground/60">Featherless AI</span> ·{" "}
            <span className="text-foreground/60">Miro</span> ·{" "}
            <span className="text-foreground/60">Next.js</span>
          </p>
          <p className="text-xs text-muted-foreground/50">
            Built for LovHack S2 by Pooja
          </p>
        </div>

      </div>
    </main>
  );
}
