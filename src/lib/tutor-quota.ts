export class TutorConfigurationError extends Error {}
export class TutorQuotaError extends Error {
  constructor(public readonly scope: "student" | "service") {
    super(scope === "student" ? "You have reached today's 120-reply demo limit. Please try again tomorrow." : "LearnLab has reached today's shared demo limit. Please try again tomorrow.");
  }
}

type Fetcher = typeof fetch;

function configuration() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new TutorConfigurationError("Tutor quota storage is not configured.");
  return { url: url.replace(/\/$/, ""), token };
}

function utcDay() {
  return new Date().toISOString().slice(0, 10);
}

async function incrementDailyCounter(key: string, fetcher: Fetcher) {
  const { url, token } = configuration();
  const response = await fetcher(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify([["INCR", key], ["EXPIRE", key, 60 * 60 * 48, "NX"]]),
  });
  if (!response.ok) throw new TutorConfigurationError("Tutor quota storage is temporarily unavailable.");
  const payload: unknown = await response.json();
  const count = Array.isArray(payload) && typeof payload[0] === "object" && payload[0] !== null
    ? (payload[0] as { result?: unknown }).result
    : undefined;
  if (typeof count !== "number") throw new TutorConfigurationError("Tutor quota storage returned an invalid response.");
  return count;
}

export async function consumeTutorQuota(studentId: string, fetcher: Fetcher = fetch) {
  const day = utcDay();
  const studentCount = await incrementDailyCounter(`learnlab:tutor:student:${studentId}:${day}`, fetcher);
  if (studentCount > 120) throw new TutorQuotaError("student");
  const serviceCount = await incrementDailyCounter(`learnlab:tutor:service:${day}`, fetcher);
  if (serviceCount > 750) throw new TutorQuotaError("service");
  return { studentRemaining: Math.max(0, 120 - studentCount), serviceRemaining: Math.max(0, 750 - serviceCount) };
}
