import { beforeEach, describe, expect, it } from "vitest";
import { ActionAccessError, authorizeStudentAction, authorizeTeacherAction, hashActionKeyForConfiguration } from "./action-access";

const studentKey = "student-demo-key-that-is-long-enough";
const teacherKey = "teacher-demo-key-that-is-long-enough";

beforeEach(() => {
  process.env.LEARNLAB_ACTION_ACCESS_GRANTS = JSON.stringify([
    { role: "student", keyHash: hashActionKeyForConfiguration(studentKey), studentId: "s1" },
    { role: "teacher", keyHash: hashActionKeyForConfiguration(teacherKey), classIds: ["c1"] },
  ]);
});

describe("action access grants", () => {
  it("allows a student key only for its bound student", () => {
    expect(() => authorizeStudentAction(studentKey, "s1")).not.toThrow();
    expect(() => authorizeStudentAction(studentKey, "s2")).toThrow(ActionAccessError);
  });

  it("allows a teacher key only for its configured classes", () => {
    expect(() => authorizeTeacherAction(teacherKey, "c1")).not.toThrow();
    expect(() => authorizeTeacherAction(teacherKey, "c2")).toThrow(ActionAccessError);
  });

  it("fails closed when action access is not configured", () => {
    delete process.env.LEARNLAB_ACTION_ACCESS_GRANTS;
    expect(() => authorizeStudentAction(studentKey, "s1")).toThrow("not configured");
  });
});
