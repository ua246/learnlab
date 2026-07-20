import { afterEach, describe, expect, it } from "vitest";
import { TutorQuotaError, consumeTutorQuota } from "./tutor-quota";

const originalUrl = process.env.UPSTASH_REDIS_REST_URL;
const originalToken = process.env.UPSTASH_REDIS_REST_TOKEN;

afterEach(() => {
  process.env.UPSTASH_REDIS_REST_URL = originalUrl;
  process.env.UPSTASH_REDIS_REST_TOKEN = originalToken;
});

describe("tutor quotas", () => {
  it("increments student and service counters through the server-only Upstash REST API", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "token";
    const requests: RequestInit[] = [];
    const fetcher = async (_url: string | URL | Request, init?: RequestInit) => {
      requests.push(init ?? {});
      return new Response(JSON.stringify([{ result: 4 }, { result: 1 }]), { status: 200 });
    };
    await expect(consumeTutorQuota({ role: "student", principalId: "s1" }, fetcher as typeof fetch)).resolves.toMatchObject({ userRemaining: 36, serviceRemaining: 76 });
    expect(requests).toHaveLength(2);
    expect(requests[0]?.body).toContain("learnlab:tutor:student:s1:");
    expect(requests[0]?.body).not.toContain("GROQ_API_KEY");
  });

  it("blocks before a provider call when the learner counter is over its daily limit", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "token";
    const fetcher = async () => new Response(JSON.stringify([{ result: 41 }]), { status: 200 });
    await expect(consumeTutorQuota({ role: "student", principalId: "s1" }, fetcher as typeof fetch)).rejects.toBeInstanceOf(TutorQuotaError);
  });
});
