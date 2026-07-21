import { describe, expect, it } from "vitest";
import { progressRepository } from "@/data/repository";
import { getStudentCoachContext, getTeacherTutorContext } from "@/services/progress";
import { buildParentTutorRecordContext, buildResponseGuidance, buildTeacherTutorRecordContext, buildTutorRecordContext, parentTutorSystemPrompt, teacherTutorSystemPrompt, tutorSystemPrompt } from "./tutor-context";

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
    expect(tutorSystemPrompt).toContain("Socratic teaching only");
    expect(tutorSystemPrompt).toContain("never force headings or a fixed template");
    expect(tutorSystemPrompt).toContain("one precise Socratic starting question");
    expect(prompt).toContain("Year 10 to Year 11 subject comparison");
    expect(prompt).toContain("Chemistry: Year 10");
  });

  it("gives the teacher assistant class evidence and respectful support guidance", async () => {
    const context = await getTeacherTutorContext("t1", progressRepository);
    const prompt = buildTeacherTutorRecordContext(context);
    expect(prompt).toContain("Maya Patel");
    expect(prompt).not.toContain("Teacher note:");
    expect(teacherTutorSystemPrompt).toContain("specific assessment, topic, homework or Year 10-to-Year 11 evidence");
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

  it("uses direct, subject-specific rules for comparison questions instead of a revision-plan template", () => {
    const guidance = buildResponseGuidance("How am I doing in Chemistry compared with Year 10?", "student");

    expect(guidance).toContain("requested subject");
    expect(guidance).toContain("Year 10 value, Year 11 value");
    expect(guidance).toContain("Do not substitute another subject");
  });

  it("keeps parent context free of invented study preferences and teacher-only notes", async () => {
    const context = await getStudentCoachContext("s1", progressRepository);
    const prompt = buildParentTutorRecordContext(context);

    expect(prompt).toContain("Chemistry: Year 10");
    expect(prompt).not.toContain("Preferred session length");
    expect(prompt).not.toContain(context.learningProfile.teacherCoachNote);
    expect(parentTutorSystemPrompt).toContain("parent-safe record");
  });

  it("gives teacher questions a direct professional response rule", () => {
    const guidance = buildResponseGuidance("Who needs a Chemistry check-in after homework?", "teacher");

    expect(guidance).toContain("professional colleague");
    expect(guidance).toContain("allocated-subject evidence");
  });
});
