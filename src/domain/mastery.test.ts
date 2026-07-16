import { describe, expect, it } from "vitest";
import { calculateTopicMastery, estimateGrade, masteryBand } from "./mastery";
import type { Assessment, AssessmentResult, Topic } from "./types";

const topic: Topic = { id: "p-energy", name: "Energy", subjectKey: "physics" };
const assessments: Assessment[] = [
  { id: "older", title: "Older", subjectKey: "physics", date: "2026-04-01", maxScore: 100 },
  { id: "newer", title: "Newer", subjectKey: "physics", date: "2026-06-01", maxScore: 100 },
];
const results: AssessmentResult[] = [
  { id: "r1", assessmentId: "older", studentId: "s1", score: 40, topicScores: [{ topicId: topic.id, score: 40 }] },
  { id: "r2", assessmentId: "newer", studentId: "s1", score: 80, topicScores: [{ topicId: topic.id, score: 80 }] },
];

describe("topic mastery", () => {
  it("weights newer evidence more heavily and classifies the result", () => {
    expect(calculateTopicMastery(topic, results, assessments)).toMatchObject({ score: 63, band: "Developing", evidenceCount: 2 });
  });

  it("returns a transparent no-evidence state", () => {
    expect(calculateTopicMastery(topic, [], assessments)).toMatchObject({ score: 0, band: "Needs attention", evidenceCount: 0 });
  });

  it("uses stable mastery and grade boundaries", () => {
    expect(masteryBand(70)).toBe("Secure");
    expect(masteryBand(44)).toBe("Needs attention");
    expect(estimateGrade(74)).toBe(8);
  });
});
