import { z } from "zod";

export const PostIdeaSchema = z.object({
  hook: z.string().min(1),
  format: z.enum(["text", "video", "carousel"]),
  summary: z.string().min(1),
});

export const PillarSchema = z.object({
  pillar_name: z.string().min(1),
  color_code: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  post_ideas: z.array(PostIdeaSchema).min(1).max(5),
});

export const StrategySchema = z.object({
  creator_profile: z.object({
    niche: z.string().min(1),
    tone: z.string().min(1),
  }),
  content_pillars: z.array(PillarSchema).min(3).max(5),
});

export const InputSchema = z.object({
  niche: z.string().min(1).max(200),
  target_audience: z.string().min(1).max(300),
  goals: z.string().min(1).max(300),
  tone: z.string().min(1).max(100),
  content_sample: z.string().max(15000).optional(),
  idempotency_key: z.string().uuid(),
});

export type PostIdea = z.infer<typeof PostIdeaSchema>;
export type Pillar = z.infer<typeof PillarSchema>;
export type Strategy = z.infer<typeof StrategySchema>;
export type GenerateInput = z.infer<typeof InputSchema>;
