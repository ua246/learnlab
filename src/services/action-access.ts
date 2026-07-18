import { createHash, timingSafeEqual } from "node:crypto";
import { resolveDemoCredential } from "@/data/demo-access";

export class ActionAccessError extends Error {
  constructor(message: string, readonly status: 401 | 403 | 503) {
    super(message);
  }
}

type StudentAccessGrant = { role: "student"; keyHash: string; studentId: string };
type TeacherAccessGrant = { role: "teacher"; keyHash: string; classIds: string[] };
type AccessGrant = StudentAccessGrant | TeacherAccessGrant;

function hashKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

function matchesHash(actual: string, expected: string): boolean {
  const actualBuffer = Buffer.from(actual, "utf8");
  const expectedBuffer = Buffer.from(expected, "utf8");
  return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer);
}

function configuredGrants(): AccessGrant[] {
  const configured = process.env.LEARNLAB_ACTION_ACCESS_GRANTS;
  if (!configured) return [];

  try {
    const grants = JSON.parse(configured) as unknown;
    if (!Array.isArray(grants)) throw new Error("not an array");
    return grants.filter((grant): grant is AccessGrant => {
      if (typeof grant !== "object" || grant === null) return false;
      const item = grant as Record<string, unknown>;
      return typeof item.keyHash === "string" && (
        (item.role === "student" && typeof item.studentId === "string") ||
        (item.role === "teacher" && Array.isArray(item.classIds) && item.classIds.every((id) => typeof id === "string"))
      );
    });
  } catch {
    throw new ActionAccessError("The action gateway is not configured", 503);
  }
}

function findGrant(key: unknown, role: AccessGrant["role"]): AccessGrant {
  if (typeof key !== "string" || key.length < 12) throw new ActionAccessError("Invalid access key", 401);
  const demoCredential = resolveDemoCredential(key);
  if (demoCredential && demoCredential.role === role) {
    return demoCredential.role === "student"
      ? { role: "student", keyHash: "fictional-demo", studentId: demoCredential.studentId }
      : { role: "teacher", keyHash: "fictional-demo", classIds: ["c1"] };
  }
  const keyHash = hashKey(key);
  const grant = configuredGrants().find((item) => item.role === role && matchesHash(keyHash, item.keyHash));
  if (!grant) throw new ActionAccessError("Invalid access key", 401);
  return grant;
}

export function authorizeStudentAction(key: unknown, studentId: unknown): void {
  if (typeof studentId !== "string") throw new ActionAccessError("studentId is required", 403);
  const grant = findGrant(key, "student");
  if (grant.role !== "student" || grant.studentId !== studentId) {
    throw new ActionAccessError("This key is not allowed to access that student", 403);
  }
}

export function authorizeTeacherAction(key: unknown, classId: unknown): void {
  if (typeof classId !== "string") throw new ActionAccessError("classId is required", 403);
  const grant = findGrant(key, "teacher");
  if (grant.role !== "teacher" || !grant.classIds.includes(classId)) {
    throw new ActionAccessError("This key is not allowed to access that class", 403);
  }
}

export function hashActionKeyForConfiguration(key: string): string {
  return hashKey(key);
}
