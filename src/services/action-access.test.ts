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

  it("rejects an unknown key when configured grants are absent", () => {
    delete process.env.LEARNLAB_ACTION_ACCESS_GRANTS;
    expect(() => authorizeStudentAction(studentKey, "s1")).toThrow("Invalid access key");
  });

  it("allows a readable fictional student code only for its own record", () => {
    delete process.env.LEARNLAB_ACTION_ACCESS_GRANTS;
    expect(() => authorizeStudentAction("maya_patel_2009_09_14", "s1")).not.toThrow();
    expect(() => authorizeStudentAction("maya_patel_2009_09_14", "s2")).toThrow(ActionAccessError);
  });
});
