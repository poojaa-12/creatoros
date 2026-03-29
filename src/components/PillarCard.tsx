"use client";

import { useState } from "react";
import { Pillar, PostIdea } from "@/lib/schema";
import { PostIdeaModal } from "./PostIdeaModal";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";

const FORMAT_LABELS: Record<string, string> = {
  text: "✍️ Text",
  video: "🎥 Video",
  carousel: "📱 Carousel",
};

interface PillarCardProps {
  pillar: Pillar;
  index: number;
}

export function PillarCard({ pillar, index }: PillarCardProps) {
  const [selectedIdea, setSelectedIdea] = useState<PostIdea | null>(null);

  return (
    <>
      <div
        className="animate-fade-in rounded-xl border border-border bg-card overflow-hidden"
        style={{ animationDelay: `${index * 100}ms` }}
      >
        {/* Color header bar */}
        <div className="h-1.5 w-full" style={{ backgroundColor: pillar.color_code }} />

        <div className="p-5">
          {/* Pillar name */}
          <div className="flex items-center gap-2.5 mb-4">
            <div
              className="h-3 w-3 rounded-full shrink-0"
              style={{ backgroundColor: pillar.color_code }}
            />
            <h3 className="font-semibold text-foreground text-sm">
              {pillar.pillar_name}
            </h3>
          </div>

          {/* Post ideas — clickable */}
          <div className="flex flex-col gap-2.5">
            {pillar.post_ideas.map((idea, j) => (
              <button
                key={j}
                onClick={() => setSelectedIdea(idea)}
                className={cn(
                  "group text-left rounded-lg bg-muted/40 p-3 border border-border/50",
                  "hover:border-border hover:bg-muted/60 transition-all cursor-pointer"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-foreground leading-snug">
                    {idea.hook}
                  </p>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 mt-0.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                </div>
                <span
                  className="inline-block mt-1.5 text-xs px-2 py-0.5 rounded-full font-medium"
                  style={{
                    backgroundColor: `${pillar.color_code}22`,
                    color: pillar.color_code,
                    border: `1px solid ${pillar.color_code}44`,
                  }}
                >
                  {FORMAT_LABELS[idea.format]}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Modal */}
      {selectedIdea && (
        <PostIdeaModal
          idea={selectedIdea}
          pillarName={pillar.pillar_name}
          pillarColor={pillar.color_code}
          onClose={() => setSelectedIdea(null)}
        />
      )}
    </>
  );
}

export function PillarCardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden animate-pulse">
      <div className="h-1.5 w-full bg-muted" />
      <div className="p-5">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="h-3 w-3 rounded-full bg-muted" />
          <div className="h-4 w-32 rounded bg-muted" />
        </div>
        <div className="flex flex-col gap-2.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-lg bg-muted/40 p-3">
              <div className="h-4 w-full rounded bg-muted mb-2" />
              <div className="h-3 w-20 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
