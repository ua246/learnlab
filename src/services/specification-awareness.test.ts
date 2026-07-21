import { describe, expect, it } from "vitest";
import { aqaSeparateSciencePoints, aqaSeparateScienceSpecifications } from "@/data/curriculum";
import { getParentOverview, getStudentProgress, getTeacherExamTimeline, saveTeacherExam, ValidationError } from "./progress";
import { progressRepository, type ProgressRepository } from "@/data/repository";

describe("specification-aware learning records", () => {
  it("installs the three AQA separate-science datasets with Paper 1 and Paper 2 points", () => {
    expect(aqaSeparateScienceSpecifications.map((item) => item.code).sort()).toEqual(["8461", "8462", "8463"]);
    for (const specification of aqaSeparateScienceSpecifications) {
      const points = aqaSeparateSciencePoints.filter((point) => point.specificationId === specification.id);
      expect(points.some((point) => point.paper === 1)).toBe(true);
      expect(points.some((point) => point.paper === 2)).toBe(true);
      expect(points.every((point) => point.sourceUrl.startsWith("https://www.aqa.org.uk/"))).toBe(true);
    }
  });

  it("returns only linked specification points, confidence and student-visible updates for a student", async () => {
    const progress = await getStudentProgress("s1", progressRepository);
    const physics = progress.upcomingExams.find((exam) => exam.id === "exam-physics-p1");
    expect(physics?.specificationPoints.map((point) => point.id)).toEqual(["aqa-8463-4-1", "aqa-8463-4-2", "aqa-8463-4-3"]);
    expect(physics?.specificationPoints.some((point) => point.confidence !== undefined)).toBe(true);
    expect(physics?.teacherUpdates.every((update) => update.visibility !== "teacher-only")).toBe(true);
    expect(progress.upcomingExams.find((exam) => exam.id === "exam-physics-p2-unlinked")?.specificationPoints).toEqual([]);
  });

  it("keeps student-only updates out of the parent overview", async () => {
    const parent = await getParentOverview("s1", progressRepository);
    const chemistry = parent.upcomingExams.find((exam) => exam.id === "exam-chemistry-p2");
    expect(chemistry?.teacherUpdates).toEqual([]);
  });

  it("builds a subject-scoped teacher timeline with explainable readiness counts", async () => {
    const timeline = await getTeacherExamTimeline("t1", "c1", progressRepository);
    expect(timeline).toHaveLength(1);
    expect(timeline[0]?.subjectKey).toBe("chemistry");
    expect(timeline[0]?.specificationPoints[0]?.readiness).toMatchObject({ secure: expect.any(Number), buildingConfidence: expect.any(Number), priorityPractice: expect.any(Number) });
  });

  it("rejects an unsupported or cross-specification exam link before it can be saved", async () => {
    const readOnlyRepository: ProgressRepository = {
      getDatabase: () => progressRepository.getDatabase(),
      addAssessmentResult: async (value) => value,
      updateHomeworkStatus: async () => undefined,
      addStudySessionSummary: async (value) => value,
      saveUpcomingExam: async (value) => value,
      saveTeacherUpdate: async (value) => value,
    };
    await expect(saveTeacherExam("t3", { title: "Bad link", date: "2026-08-30", classId: "c1", subjectKey: "physics", specificationCode: "8463", paper: 1, assessmentType: "mock", specificationPointIds: ["aqa-8462-4-1"] }, readOnlyRepository)).rejects.toBeInstanceOf(ValidationError);
    await expect(saveTeacherExam("t3", { title: "Unsupported", date: "2026-08-30", classId: "c1", subjectKey: "physics", specificationCode: "9999", paper: 1, assessmentType: "mock", specificationPointIds: [] }, readOnlyRepository)).rejects.toBeInstanceOf(ValidationError);
  });
});
