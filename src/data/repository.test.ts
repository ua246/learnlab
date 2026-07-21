import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { JsonProgressRepository } from "./repository";

const originalUrl = process.env.UPSTASH_REDIS_REST_URL;
const originalToken = process.env.UPSTASH_REDIS_REST_TOKEN;
const originalFetch = global.fetch;

afterEach(() => {
  process.env.UPSTASH_REDIS_REST_URL = originalUrl;
  process.env.UPSTASH_REDIS_REST_TOKEN = originalToken;
  vi.stubGlobal("fetch", originalFetch);
});

describe("JsonProgressRepository shared demo persistence", () => {
  it("recovers from an incompatible shared demo record", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ result: JSON.stringify({ users: [] }) })));

    const repository = new JsonProgressRepository(path.join(process.cwd(), "data", "seed.json"));
    const database = await repository.getDatabase();

    expect(database.students).toHaveLength(10);
    expect(database.students.some((student) => student.id === "s4")).toBe(true);
  });

  it("sends the full SET command in the Upstash request body", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";
    const calls: Array<{ url: string; init?: RequestInit }> = [];
    vi.stubGlobal("fetch", async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), init });
      return new Response(JSON.stringify({ result: init?.method === "POST" ? "OK" : null }));
    });

    const repository = new JsonProgressRepository(path.join(process.cwd(), "data", "seed.json"));
    const database = await repository.getDatabase();
    await repository.saveUpcomingExam(database.upcomingExams[0]!, []);

    const write = calls.find((call) => call.init?.method === "POST");
    expect(write?.url).toBe("https://example.upstash.io");
    const command = JSON.parse(String(write?.init?.body));
    expect(command[0]).toBe("SET");
    expect(command[1]).toBe("learnlab:fictional-demo:database");
    expect(typeof command[2]).toBe("string");
  });
});
