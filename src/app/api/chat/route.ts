export const runtime = "edge";

import { featherless, MODEL_CHAIN } from "@/lib/featherless";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatRequest {
  idea: {
    hook: string;
    format: string;
    summary: string;
  };
  pillarName: string;
  messages: ChatMessage[];
}

export async function POST(req: Request) {
  let body: ChatRequest;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 });
  }

  const { idea, pillarName, messages } = body;

  const systemPrompt = `You are a sharp, direct content strategy coach helping a solo creator develop a specific post idea. Be concrete, not generic.

The creator is working on this idea:
- Content Pillar: ${pillarName}
- Hook: "${idea.hook}"
- Format: ${idea.format.toUpperCase()}
- Summary: ${idea.summary}

Your job:
1. Ask specific questions to help them flesh out the idea (who exactly is the audience, what's their pain, what's the surprising angle, what's the one thing they want viewers to remember)
2. Give them a concrete outline or structure for this specific format (${idea.format})
3. Suggest a strong opening line or first frame
4. Point out what could make this idea fail and how to avoid it

Be direct. Short paragraphs. Use bullet points. No fluff. Think like a creator coach, not a generic AI.`;

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      try {
        let aiStream;
        for (const model of MODEL_CHAIN) {
          try {
            aiStream = await featherless.chat.completions.create({
              model,
              messages: [{ role: "system", content: systemPrompt }, ...messages],
              stream: true,
              max_tokens: 1024,
            });
            break;
          } catch {
            // try next model
          }
        }
        if (!aiStream) throw new Error("All models unavailable");

        for await (const chunk of aiStream) {
          const text = chunk.choices[0]?.delta?.content ?? "";
          if (text) {
            controller.enqueue(encoder.encode(text));
          }
        }
      } catch (e) {
        console.error("Chat error:", e);
        controller.enqueue(encoder.encode("Sorry, something went wrong. Try again."));
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
