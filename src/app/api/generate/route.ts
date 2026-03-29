export const runtime = "edge";

import { featherless, MODEL_CHAIN } from "@/lib/featherless";
import { buildPrompt } from "@/lib/prompt";
import { InputSchema, StrategySchema, Pillar } from "@/lib/schema";

const encoder = new TextEncoder();

function send(controller: ReadableStreamDefaultController, event: string, data: object) {
  controller.enqueue(
    encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
  );
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 });
  }

  const parsed = InputSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: parsed.error.flatten() }), { status: 422 });
  }

  const input = parsed.data;

  // Truncate content_sample to 2000 words
  if (input.content_sample) {
    const words = input.content_sample.split(/\s+/);
    if (words.length > 2000) {
      input.content_sample = words.slice(0, 2000).join(" ");
    }
  }

  const stream = new ReadableStream({
    async start(controller) {
      try {
        // Step 1: Signal analysis started
        send(controller, "step", { step: 1, status: "done" });

        // Step 2: Stream from Featherless AI
        send(controller, "step", { step: 2, status: "active" });

        let fullText = "";
        let modelSucceeded = false;

        for (const model of MODEL_CHAIN) {
          try {
            fullText = "";
            // Send reset so client clears any partial tokens from a previous attempt
            send(controller, "reset", {});

            const aiStream = await featherless.chat.completions.create({
              model,
              messages: [{ role: "user", content: buildPrompt(input) }],
              stream: true,
              max_tokens: 4096,
            });

            for await (const chunk of aiStream) {
              const text = chunk.choices[0]?.delta?.content ?? "";
              if (text) {
                fullText += text;
                send(controller, "token", { text });
              }
            }
            modelSucceeded = true;
            break; // stream completed successfully
          } catch (e) {
            console.warn(`Model ${model} failed, trying next...`, String(e).slice(0, 120));
          }
        }

        if (!modelSucceeded) {
          send(controller, "error", { message: "All models are temporarily busy. Please try again in a moment." });
          controller.close();
          return;
        }

        // Validate with up to 2 retries
        let strategy;
        let lastError = "";

        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            // Strip markdown code blocks if model wraps output
            const cleaned = fullText
              .replace(/^```json\s*/i, "")
              .replace(/^```\s*/i, "")
              .replace(/\s*```$/i, "")
              .trim();

            strategy = StrategySchema.parse(JSON.parse(cleaned));
            break;
          } catch (e) {
            lastError = String(e);
            if (attempt < 2) {
              send(controller, "token", { text: "" }); // heartbeat
              const fix = await featherless.chat.completions.create({
                model: MODEL_CHAIN[0],
                messages: [
                  { role: "user", content: buildPrompt(input) },
                  { role: "assistant", content: fullText },
                  {
                    role: "user",
                    content: `Your JSON failed validation with this error: ${lastError}\n\nReturn ONLY the corrected JSON, nothing else.`,
                  },
                ],
                max_tokens: 4096,
              });
              fullText = fix.choices[0].message.content ?? "";
            }
          }
        }

        if (!strategy) {
          send(controller, "error", {
            message: "Could not generate valid strategy. Please try again.",
          });
          controller.close();
          return;
        }

        // Send parsed pillars progressively
        for (const pillar of strategy.content_pillars) {
          send(controller, "pillar", { pillar });
        }

        send(controller, "step", { step: 2, status: "done" });

        // Step 3: Miro board is created client-side to avoid server IP blocks
        send(controller, "step", { step: 3, status: "pending" });
        send(controller, "complete", { strategy, miroUrl: "" });
      } catch (e) {
        console.error("Generate route error:", e);
        send(controller, "error", {
          message: "Generation failed. Please check your API key and try again.",
        });
      }

      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
