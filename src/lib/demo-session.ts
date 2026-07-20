import { createHmac, timingSafeEqual } from "node:crypto";
import { demoCredentials, type DemoSession } from "@/data/demo-access";

const cookieName = "learnlab_demo_session";

function sessionSecret(): string | undefined {
  return process.env.TUTOR_SESSION_SECRET;
}

function signature(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createDemoSession(session: DemoSession): string | undefined {
  const secret = sessionSecret();
  if (!secret) return undefined;
  const payload = session.role === "student" ? `student:${session.studentId}` : session.role === "teacher" ? `teacher:${session.teacherId}` : `parent:${session.parentId}`;
  return `${payload}.${signature(payload, secret)}`;
}

export function readDemoSession(value: string | undefined): DemoSession | undefined {
  const secret = sessionSecret();
  if (!value || !secret) return undefined;
  const [payload, providedSignature, extra] = value.split(".");
  if (!payload || !providedSignature || extra) return undefined;
  const expectedSignature = signature(payload, secret);
  const received = Buffer.from(providedSignature);
  const expected = Buffer.from(expectedSignature);
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return undefined;

  const [role, id, extraPart] = payload.split(":");
  if (extraPart || (role !== "student" && role !== "teacher" && role !== "parent") || !id) return undefined;
  return demoCredentials.find((credential) =>
    role === "student" ? credential.role === "student" && credential.studentId === id
      : role === "teacher" ? credential.role === "teacher" && credential.teacherId === id
        : credential.role === "parent" && credential.parentId === id,
  );
}

export { cookieName };
