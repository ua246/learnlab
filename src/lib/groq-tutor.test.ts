import { afterEach, describe, expect, it } from "vitest";
import { defaultTutorModel, GroqTutorError, requestGroqTutorReply } from "./groq-tutor";

const originalKey = process.env.GROQ_API_KEY;
afterEach(() => { process.env.GROQ_API_KEY = originalKey; });

describe("Groq tutor client", () => {
  it("uses the locked model and caps replies", async () => {
    process.env.GROQ_API_KEY = "test-key";
    let request: RequestInit | undefined;
    const fetcher = async (_url: string | URL | Request, init?: RequestInit) => {
      request = init;
      return new Response(JSON.stringify({ choices: [{ message: { content: "Try calculating the resultant force first." } }] }), { status: 200 });
    };
    await expect(requestGroqTutorReply({ system: "locked", recordContext: "facts", guidance: "Answer the newest question directly.", history: [], message: "Help" }, fetcher as typeof fetch)).resolves.toBe("Try calculating the resultant force first.");
    expect(request?.body).toContain(`"model":"${defaultTutorModel}"`);
    expect(request?.body).toContain('"max_tokens":500');
    expect(request?.body).toContain('"reasoning_effort":"none"');
    expect(request?.body).toContain('"reasoning_format":"hidden"');
    expect(request?.body).toContain("Newest-message response rule: Answer the newest question directly.");
  });

  it("does not expose an upstream failure to the learner", async () => {
    process.env.GROQ_API_KEY = "test-key";
    const fetcher = async () => new Response(JSON.stringify({ error: { message: "upstream detail" } }), { status: 429 });
    await expect(requestGroqTutorReply({ system: "locked", recordContext: "facts", history: [], message: "Help" }, fetcher as typeof fetch)).rejects.toBeInstanceOf(GroqTutorError);
  });

  it("removes raw thinking text if a provider returns it despite the hidden setting", async () => {
    process.env.GROQ_API_KEY = "test-key";
    const fetcher = async () => new Response(JSON.stringify({ choices: [{ message: { content: "<think>private plan</think>Ask: what is the unit of power?" } }] }), { status: 200 });
    await expect(requestGroqTutorReply({ system: "locked", recordContext: "facts", history: [], message: "Help" }, fetcher as typeof fetch)).resolves.toBe("Ask: what is the unit of power?");
  });
});
