import { GenerateInput } from "./schema";

export function buildPrompt(input: GenerateInput): string {
  const profile = {
    niche: input.niche,
    target_audience: input.target_audience,
    goals: input.goals,
    tone: input.tone,
    ...(input.content_sample ? { content_sample: input.content_sample } : {}),
  };

  return `You are an expert content strategist for solo creators. Your job is to generate a structured content strategy.

CRITICAL: You MUST respond with ONLY valid JSON. No markdown, no explanation, no code blocks. Raw JSON only.

Return exactly this structure:
{
  "creator_profile": {
    "niche": "the creator's niche in 3-5 words",
    "tone": "the creator's tone in 2-3 words"
  },
  "content_pillars": [
    {
      "pillar_name": "Pillar Name",
      "color_code": "#HexColor",
      "post_ideas": [
        {
          "hook": "Specific, punchy hook that stops the scroll",
          "format": "text",
          "summary": "2-sentence description of what this post covers and why it resonates"
        }
      ]
    }
  ]
}

Rules:
- Generate exactly 4 content pillars
- Each pillar has exactly 3 post ideas
- Hooks must be specific and actionable, not generic (e.g. "I spent 30 days posting daily. Here's what actually moved the needle" not "Content tips")
- format must be one of: "text", "video", or "carousel"
- Each pillar must have a distinct, vibrant hex color (avoid similar colors)
- Make everything specific to the creator's niche, not generic advice

Creator Profile:
${JSON.stringify(profile, null, 2)}`;
}
