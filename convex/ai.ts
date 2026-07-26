import { action } from "./_generated/server";
import { v } from "convex/values";

// Real AI via any OpenAI-COMPATIBLE chat-completions endpoint. Set the key in Convex,
// NOT in .env.local (that's only read by Next.js). Defaults to OpenAI, but you can point
// it at a FREE provider like Groq (free key, no card, OpenAI-compatible):
//   npx convex env set OPENAI_BASE_URL https://api.groq.com/openai/v1/chat/completions
//   npx convex env set OPENAI_API_KEY  gsk_...            (free key from console.groq.com)
//   npx convex env set OPENAI_MODEL    llama-3.3-70b-versatile
// For OpenAI itself, leave OPENAI_BASE_URL unset and use OPENAI_MODEL=gpt-4o-mini.
function chatCompletionsUrl(): string {
  return process.env.OPENAI_BASE_URL || "https://api.openai.com/v1/chat/completions";
}

async function callOpenAI(system: string, userPrompt: string, maxTokens: number): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("NOT_CONFIGURED");
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const res = await fetch(chatCompletionsUrl(), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      messages: [
        { role: "system", content: system },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`OpenAI API error ${res.status}: ${detail.slice(0, 300)}`);
  }

  const data = await res.json();
  return String(data.choices?.[0]?.message?.content || "").trim();
}

// A short code continuation / improvement suggestion for the current buffer.
export const getCompletion = action({
  args: {
    code: v.string(),
    language: v.string(),
  },
  handler: async (_ctx, args): Promise<{ available: boolean; suggestion: string; error?: string }> => {
    try {
      const suggestion = await callOpenAI(
        "You are an expert pair programmer. Given a code snippet, respond with ONLY the most useful next lines of code (a completion or an improvement). Output raw code only — no prose, no markdown fences, no explanation.",
        `Language: ${args.language}\n\nCode so far:\n${args.code.slice(0, 6000)}\n\nProvide the best next lines of code:`,
        400
      );
      return { available: true, suggestion };
    } catch (e) {
      const msg = e instanceof Error ? e.message : "AI error";
      if (msg === "NOT_CONFIGURED") {
        return { available: false, suggestion: "", error: "AI is not configured. Set OPENAI_API_KEY in Convex to enable it." };
      }
      return { available: false, suggestion: "", error: msg };
    }
  },
});

// Progressive hints about the current code (bugs, improvements, next steps).
export const getHints = action({
  args: {
    code: v.string(),
    language: v.string(),
    problemTitle: v.optional(v.string()),
  },
  handler: async (_ctx, args): Promise<{ available: boolean; hints: string[]; error?: string }> => {
    try {
      const raw = await callOpenAI(
        "You are a coding mentor. Give 3 short, progressively-deeper hints about the given code (correctness, then improvement, then a concrete next step). Respond as a JSON array of 3 strings and nothing else.",
        `Language: ${args.language}\nProblem: ${args.problemTitle || "General code review"}\n\nCode:\n${args.code.slice(0, 6000)}\n\nReturn a JSON array of exactly 3 hint strings:`,
        600
      );
      let hints: string[] = [];
      try {
        // Model may wrap JSON in prose or fences — extract the array defensively.
        const match = raw.match(/\[[\s\S]*\]/);
        const parsed = JSON.parse(match ? match[0] : raw);
        if (Array.isArray(parsed)) hints = parsed.map((h) => String(h)).slice(0, 3);
      } catch {
        hints = raw.split("\n").map((l) => l.replace(/^\s*[-*\d.]+\s*/, "").trim()).filter(Boolean).slice(0, 3);
      }
      return { available: true, hints };
    } catch (e) {
      const msg = e instanceof Error ? e.message : "AI error";
      if (msg === "NOT_CONFIGURED") {
        return { available: false, hints: [], error: "AI is not configured. Set OPENAI_API_KEY in Convex to enable it." };
      }
      return { available: false, hints: [], error: msg };
    }
  },
});
