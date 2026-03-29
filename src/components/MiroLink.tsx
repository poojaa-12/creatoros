"use client";

import { ExternalLink, Copy, Check } from "lucide-react";
import { useState } from "react";

interface MiroLinkProps {
  url: string;
}

export function MiroLink({ url }: MiroLinkProps) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="animate-fade-in rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-emerald-400 mb-1">
            🎉 Your Miro board is ready!
          </p>
          <p className="text-xs text-muted-foreground">
            Your color-coded content strategy has been built in Miro.
          </p>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
        >
          <ExternalLink className="h-4 w-4" />
          Open Miro Board
        </a>
        <button
          onClick={copyLink}
          className="flex items-center justify-center gap-2 rounded-lg border border-border bg-muted/30 px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
        >
          {copied ? (
            <Check className="h-4 w-4 text-emerald-400" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}
