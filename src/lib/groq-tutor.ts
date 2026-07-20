export class GroqTutorError extends Error {}

export type TutorMessage = { role: "user" | "assistant"; content: string };

export const defaultTutorModel = "qwen/qwen3.6-27b";

export async function requestGroqTutorReply(input: { system: string; recordContext: string; summary?: string; history: TutorMessage[]; message: string }, fetcher: typeof fetch = fetch) {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new GroqTutorError("Tutor model is not configured.");
  const response = await fetcher("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.TUTOR_MODEL || defaultTutorModel,
      temperature: 0.35,
      max_tokens: 500,
      messages: [
        { role: "system", content: input.system },
        { role: "system", content: input.recordContext },
        ...(input.summary ? [{ role: "system", content: `Compact session summary: ${input.summary}` }] : []),
        ...input.history,
        { role: "user", content: input.message },
      ],
    }),
  });
  const payload: unknown = await response.json().catch(() => null);
  const content = payload && typeof payload === "object"
    ? (payload as { choices?: Array<{ message?: { content?: unknown } }> }).choices?.[0]?.message?.content
    : undefined;
  if (!response.ok || typeof content !== "string" || !content.trim()) throw new GroqTutorError("Tutor model is temporarily unavailable.");
  return content.trim();
}
