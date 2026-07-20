import { describe, expect, it } from "vitest";
import { progressRepository } from "@/data/repository";
import { getStudentProgress, getTeacherTutorContext } from "./progress";
import { buildTutorRecordContext } from "./tutor-context";

describe("multi-year learning record", () => {
  it("provides Year 10 Paper 1-led records for every fictional learner", async () => {
    const database = await progressRepository.getDatabase();

    expect(database.academicYearRecords).toHaveLength(10);
    expect(database.academicYearRecords.every((record) => record.academicYear === "2024-2025" && record.yearGroup === 10 && record.subjects.length === 3)).toBe(true);
    expect(database.academicYearRecords[0].subjects.every((subject) => subject.assessments.length === 3 && subject.assessments.some((assessment) => assessment.paperFocus === "Paper 1"))).toBe(true);
  });

  it("keeps Year 10 evidence separate while calculating a Year 10 to Year 11 growth summary", async () => {
    const progress = await getStudentProgress("s1", progressRepository);

    expect(progress.learningHistory.academicYears.map((year) => year.yearGroup)).toEqual([10, 11]);
    expect(progress.learningHistory.subjectGrowth).toHaveLength(3);
    expect(progress.learningHistory.summary).toContain("Since Year 10");
    expect(progress.recentAssessments.every((assessment) => assessment.date.startsWith("2026-"))).toBe(true);
  });

  it("stores exam-skill evidence independently of subject scores and supplies a compact history to the student tutor", async () => {
    const context = await getStudentProgress("s1", progressRepository);
    const database = await progressRepository.getDatabase();
    const profile = database.learningProfiles.find((item) => item.studentId === "s1");

    expect(context.learningHistory.skillGrowth.map((skill) => skill.skillKey)).toContain("calculation-working");
    expect(context.learningHistory.skillGrowth[0]).toHaveProperty("year10Status");
    expect(buildTutorRecordContext(context, profile!)).toContain("Year 10 to Year 11 subject comparison");
  });

  it("does not send another subject's longitudinal evidence to a subject teacher", async () => {
    const biologyContext = await getTeacherTutorContext("t2", progressRepository);

    expect(biologyContext.longitudinalRecords[0].history.subjectGrowth.map((subject) => subject.subjectKey)).toEqual(["biology"]);
    expect(biologyContext.longitudinalRecords[0].history.skillGrowth.map((skill) => skill.subjectKey)).toEqual(["biology"]);
  });
});
