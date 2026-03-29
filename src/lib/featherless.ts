import OpenAI from "openai";

export const featherless = new OpenAI({
  apiKey: process.env.FEATHERLESS_API_KEY!,
  baseURL: "https://api.featherless.ai/v1",
});

// Model chain — tried in order until one works
export const MODEL = "meta-llama/Llama-3.3-70B-Instruct";
export const MODEL_CHAIN = [
  "meta-llama/Llama-3.3-70B-Instruct",   // primary — unlocked via HuggingFace
  "Qwen/Qwen2.5-32B-Instruct",            // fallback 1
  "Qwen/Qwen2.5-14B-Instruct",            // fallback 2
  "Qwen/Qwen2.5-7B-Instruct",             // fallback 3
  "mistralai/Mistral-7B-Instruct-v0.3",   // fallback 4
];
