"use client";

import { PostIdea } from "@/lib/schema";
import { X, Plus, Trash2, Link2, StickyNote, Send, Bot } from "lucide-react";
import { useEffect, useState, useRef } from "react";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const FORMAT_LABELS: Record<string, string> = {
  text: "✍️ Text",
  video: "🎥 Video",
  carousel: "📱 Carousel",
};

const FORMAT_TIPS: Record<string, string> = {
  video: "Keep it under 60 seconds for Reels/Shorts. Hook in the first 2 seconds.",
  carousel: "Aim for 5–8 slides. First slide = hook. Last slide = CTA.",
  text: "Lead with the hook, break into short paragraphs. End with a question to drive comments.",
};

// Stable key per idea based on hook text
function storageKey(hook: string) {
  return `creatoros:idea:${hook.slice(0, 60).replace(/\s+/g, "_")}`;
}

interface IdeaData {
  notes: string;
  links: string[];
}

function loadData(hook: string): IdeaData {
  if (typeof window === "undefined") return { notes: "", links: [] };
  try {
    const raw = localStorage.getItem(storageKey(hook));
    if (raw) return JSON.parse(raw);
  } catch {}
  return { notes: "", links: [] };
}

function saveData(hook: string, data: IdeaData) {
  try {
    localStorage.setItem(storageKey(hook), JSON.stringify(data));
  } catch {}
}

interface PostIdeaModalProps {
  idea: PostIdea;
  pillarName: string;
  pillarColor: string;
  onClose: () => void;
}

export function PostIdeaModal({
  idea,
  pillarName,
  pillarColor,
  onClose,
}: PostIdeaModalProps) {
  const [notes, setNotes] = useState("");
  const [links, setLinks] = useState<string[]>([]);
  const [linkInput, setLinkInput] = useState("");
  const [saved, setSaved] = useState(false);
  const saveTimer = useRef<NodeJS.Timeout | null>(null);

  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  async function sendMessage(text?: string) {
    const content = (text ?? chatInput).trim();
    if (!content || chatLoading) return;
    setChatInput("");

    const userMsg: ChatMessage = { role: "user", content };
    const next = [...chatMessages, userMsg];
    setChatMessages(next);
    setChatLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea, pillarName, messages: next }),
      });

      if (!res.body) throw new Error("No stream");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let aiText = "";

      setChatMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        aiText += decoder.decode(value, { stream: true });
        setChatMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: "assistant", content: aiText };
          return updated;
        });
        chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }
    } catch {
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Something went wrong. Try again." },
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  // Auto-scroll on new messages
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Load saved data on open
  useEffect(() => {
    const data = loadData(idea.hook);
    setNotes(data.notes);
    setLinks(data.links);
  }, [idea.hook]);

  // Auto-save notes with debounce
  useEffect(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveData(idea.hook, { notes, links });
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    }, 600);
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
  }, [notes, links, idea.hook]);

  // Escape to close
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function addLink() {
    const trimmed = linkInput.trim();
    if (!trimmed) return;
    // Prepend https:// if missing
    const url = trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
    setLinks((prev) => [...prev, url]);
    setLinkInput("");
  }

  function removeLink(index: number) {
    setLinks((prev) => prev.filter((_, i) => i !== index));
  }

  function getLinkLabel(url: string) {
    try {
      const u = new URL(url);
      if (u.hostname.includes("notion")) return "📝 Notion";
      if (u.hostname.includes("youtube") || u.hostname.includes("youtu.be")) return "🎥 YouTube";
      if (u.hostname.includes("drive.google")) return "📁 Google Drive";
      if (u.hostname.includes("docs.google")) return "📄 Google Docs";
      if (u.hostname.includes("figma")) return "🎨 Figma";
      return `🔗 ${u.hostname.replace("www.", "")}`;
    } catch {
      return `🔗 ${url.slice(0, 30)}...`;
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg max-h-[90vh] rounded-2xl border border-border bg-card shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Color bar */}
        <div className="h-1.5 w-full shrink-0" style={{ backgroundColor: pillarColor }} />

        {/* Scrollable content */}
        <div className="overflow-y-auto flex-1 p-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 mb-5">
            <div className="flex items-center gap-2">
              <div
                className="h-2.5 w-2.5 rounded-full shrink-0 mt-0.5"
                style={{ backgroundColor: pillarColor }}
              />
              <span className="text-xs font-medium text-muted-foreground">
                {pillarName}
              </span>
            </div>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Hook */}
          <h2 className="text-lg font-semibold text-foreground leading-snug mb-3">
            {idea.hook}
          </h2>

          {/* Format badge */}
          <span
            className="inline-block text-sm px-3 py-1 rounded-full font-medium mb-5"
            style={{
              backgroundColor: `${pillarColor}22`,
              color: pillarColor,
              border: `1px solid ${pillarColor}44`,
            }}
          >
            {FORMAT_LABELS[idea.format]}
          </span>

          {/* Summary */}
          <div
            className="rounded-xl p-4 text-sm text-foreground leading-relaxed mb-4"
            style={{ backgroundColor: `${pillarColor}11`, border: `1px solid ${pillarColor}22` }}
          >
            {idea.summary}
          </div>

          {/* Format tip */}
          <div className="rounded-xl bg-muted/30 p-3 text-xs text-muted-foreground leading-relaxed mb-5">
            <span className="font-medium text-foreground">Tip: </span>
            {FORMAT_TIPS[idea.format]}
          </div>

          {/* Divider */}
          <div className="border-t border-border mb-5" />

          {/* Notes */}
          <div className="mb-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5">
                <StickyNote className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs font-medium text-foreground">Notes</span>
              </div>
              {saved && (
                <span className="text-xs text-muted-foreground">Saved ✓</span>
              )}
            </div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add your notes, thoughts, script ideas..."
              rows={4}
              className="w-full rounded-lg bg-muted/40 border border-border/60 p-3 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:border-border focus:bg-muted/60 transition-all"
            />
          </div>

          {/* Links */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs font-medium text-foreground">Links</span>
            </div>

            {/* Saved links */}
            {links.length > 0 && (
              <div className="flex flex-col gap-1.5 mb-2">
                {links.map((link, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-2 rounded-lg bg-muted/40 border border-border/60 px-3 py-2"
                  >
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-foreground hover:underline truncate flex-1"
                    >
                      {getLinkLabel(link)}
                    </a>
                    <button
                      onClick={() => removeLink(i)}
                      className="text-muted-foreground hover:text-destructive transition-colors shrink-0"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add link input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={linkInput}
                onChange={(e) => setLinkInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addLink()}
                placeholder="Paste Notion, YouTube, Drive, or any URL..."
                className="flex-1 rounded-lg bg-muted/40 border border-border/60 px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-border transition-all"
              />

              <button
                onClick={addLink}
                disabled={!linkInput.trim()}
                className="shrink-0 flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: `${pillarColor}22`,
                  color: pillarColor,
                  border: `1px solid ${pillarColor}44`,
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-border my-5" />

          {/* AI Coach Chat */}
          <div>
            <div className="flex items-center gap-1.5 mb-3">
              <Bot className="h-3.5 w-3.5" style={{ color: pillarColor }} />
              <span className="text-xs font-medium text-foreground">Ask your content coach</span>
            </div>

            {/* Starter prompts — shown when chat is empty */}
            {chatMessages.length === 0 && (
              <div className="flex flex-col gap-1.5 mb-3">
                {[
                  "Give me a detailed outline for this idea",
                  "What questions should I answer before making this?",
                  "What's a strong opening line for this?",
                ].map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    disabled={chatLoading}
                    className="text-left text-xs rounded-lg px-3 py-2 border transition-all hover:opacity-80 disabled:opacity-40"
                    style={{
                      backgroundColor: `${pillarColor}11`,
                      borderColor: `${pillarColor}33`,
                      color: pillarColor,
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {/* Messages */}
            {chatMessages.length > 0 && (
              <div className="flex flex-col gap-3 mb-3 max-h-64 overflow-y-auto rounded-xl bg-muted/20 p-3 border border-border/40">
                {chatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "text-foreground font-medium text-right"
                        : "text-muted-foreground"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <span
                        className="inline-block rounded-lg px-3 py-2"
                        style={{ backgroundColor: `${pillarColor}22`, color: pillarColor }}
                      >
                        {msg.content}
                      </span>
                    ) : (
                      <span>{msg.content}{chatLoading && i === chatMessages.length - 1 && <span className="animate-pulse">▋</span>}</span>
                    )}
                  </div>
                ))}
                <div ref={chatBottomRef} />
              </div>
            )}

            {/* Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Ask anything about this idea..."
                disabled={chatLoading}
                className="flex-1 rounded-lg bg-muted/40 border border-border/60 px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-border transition-all disabled:opacity-50"
              />
              <button
                onClick={() => sendMessage()}
                disabled={!chatInput.trim() || chatLoading}
                className="shrink-0 flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: `${pillarColor}22`,
                  color: pillarColor,
                  border: `1px solid ${pillarColor}44`,
                }}
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
