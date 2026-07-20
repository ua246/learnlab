import { describe, expect, it } from "vitest";
import { progressRepository } from "@/data/repository";
import { getStudentCoachContext, getTeacherTutorContext } from "@/services/progress";
import { buildTeacherTutorRecordContext, buildTutorRecordContext, teacherTutorSystemPrompt, tutorSystemPrompt } from "./tutor-context";

describe("tutor context", () => {
  it("uses separate-science evidence but excludes teacher-only notes and identifiers", async () => {
    const context = await getStudentCoachContext("s1", progressRepository);
    const prompt = buildTutorRecordContext(context, context.learningProfile);
    expect(prompt).toContain("Physics");
    expect(prompt).toContain("Chemistry");
    expect(prompt).toContain("Biology");
    expect(prompt).not.toContain(context.learningProfile.teacherCoachNote);
    expect(prompt).not.toContain("s1");
    expect(tutorSystemPrompt).toContain("Higher-tier AQA GCSE separate Biology, Chemistry and Physics");
    expect(tutorSystemPrompt).toContain("one precise question at a time");
    expect(tutorSystemPrompt).toContain("STUDENT RESPONSE TEMPLATE");
    expect(tutorSystemPrompt).toContain("## Today's focus");
  });

  it("gives the teacher assistant class evidence and respectful support guidance", async () => {
    const context = await getTeacherTutorContext("t1", progressRepository);
    const prompt = buildTeacherTutorRecordContext(context);
    expect(prompt).toContain("Maya Patel");
    expect(prompt).not.toContain("Teacher note:");
    expect(teacherTutorSystemPrompt).toContain("specific assessment, topic or homework evidence");
    expect(teacherTutorSystemPrompt).toContain("Do not use labels such as lazy, weak, at-risk or incapable");
  });

  it("limits each subject teacher to their allocated science evidence", async () => {
    const context = await getTeacherTutorContext("t2", progressRepository);
    const prompt = buildTeacherTutorRecordContext(context);

    expect(context.allowedSubjects).toEqual(["biology"]);
    expect(context.subjectPerformance.map((subject) => subject.subjectKey)).toEqual(["biology"]);
    expect(prompt).toContain("Biology");
    expect(prompt).not.toContain("Chemistry:");
    expect(prompt).not.toContain("Physics:");
  });
});
