import { afterEach, describe, expect, it } from "vitest";
import { POST } from "./route";
import { cookieName, readDemoSession } from "@/lib/demo-session";

const originalSecret = process.env.TUTOR_SESSION_SECRET;

afterEach(() => {
  process.env.TUTOR_SESSION_SECRET = originalSecret;
});

describe("demo login", () => {
  it("creates a parent session that resolves to the parent and linked student", async () => {
    process.env.TUTOR_SESSION_SECRET = "test-secret";
    const response = await POST(new Request("http://localhost/api/demo-login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: "rina_patel_1981_06_20" }),
    }));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ role: "parent", redirectTo: "/parent" });
    const session = readDemoSession(response.cookies.get(cookieName)?.value);
    expect(session).toMatchObject({ role: "parent", parentId: "p1", studentId: "s1", displayName: "Rina Patel" });
  });
});
