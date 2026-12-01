import type { AiSettings } from "./types";

export const PROVIDER_DEFAULTS: Record<AiSettings["provider"], { baseUrl: string; model: string; label: string }> = {
  anthropic: { baseUrl: "https://api.anthropic.com/v1/messages", model: "claude-sonnet-4-6", label: "Anthropic (Claude)" },
  openai: {
    baseUrl: "https://api.groq.com/openai/v1/chat/completions",
    model: "llama-3.3-70b-versatile",
    label: "OpenAI-compatible (Groq / OpenRouter / etc.)",
  },
  gemini: {
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
    model: "gemini-2.0-flash",
    label: "Google Gemini",
  },
};

export async function callAI(settings: AiSettings, prompt: string): Promise<string> {
  const { provider, baseUrl, apiKey, model } = settings;
  if (!apiKey) throw new Error("No API key set for this provider.");

  if (provider === "anthropic") {
    const resp = await fetch(baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({ model, max_tokens: 1200, messages: [{ role: "user", content: prompt }] }),
    });
    if (!resp.ok) throw new Error(`Anthropic API error ${resp.status}: ${(await resp.text()).slice(0, 200)}`);
    const data = await resp.json();
    return (data.content || []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("\n");
  }

  if (provider === "openai") {
    const resp = await fetch(baseUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, max_tokens: 1200, messages: [{ role: "user", content: prompt }] }),
    });
    if (!resp.ok) throw new Error(`API error ${resp.status}: ${(await resp.text()).slice(0, 200)}`);
    const data = await resp.json();
    return data.choices?.[0]?.message?.content || "";
  }

  if (provider === "gemini") {
    const url = `${baseUrl.replace("{model}", model)}?key=${apiKey}`;
    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });
    if (!resp.ok) throw new Error(`Gemini API error ${resp.status}: ${(await resp.text()).slice(0, 200)}`);
    const data = await resp.json();
    return (data.candidates?.[0]?.content?.parts || []).map((p: any) => p.text).join("\n");
  }

  throw new Error("Unknown provider");
}

export interface AiPrepResult {
  summary: string;
  steps: string[];
}

export async function generatePrepPlan(settings: AiSettings, item: {
  type: string; title: string; org: string; status: string; date: string; priority: string; notes: string;
}): Promise<AiPrepResult> {
  const kind = item.type === "job" ? "job application" : "competitive exam";
  const prompt = `You are helping a candidate prepare for a ${kind}.
Title: ${item.title}
Organization: ${item.org}
Type: ${item.type}
Status: ${item.status}
Target date: ${item.date}
Priority: ${item.priority}
Existing notes: ${item.notes || "none"}

Write a tailored preparation plan for this specific role/exam (be concrete to the domain, not generic advice).
Respond with ONLY valid JSON, no markdown fences, no preamble, in exactly this shape:
{"summary": "2-3 sentence overview of what this demands and how to approach prep", "steps": ["step 1", "step 2", "..."]}
Provide 6-9 concrete, ordered, actionable steps.`;

  const text = await callAI(settings, prompt);
  const clean = text.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}
