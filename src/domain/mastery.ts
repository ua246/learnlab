import type { Assessment, AssessmentResult, MasteryBand, Topic, TopicMastery } from "./types";

export function masteryBand(score: number): MasteryBand {
  if (score >= 70) return "Secure";
  if (score >= 45) return "Developing";
  return "Needs attention";
}

/** Recent evidence is weighted more heavily while keeping the calculation transparent. */
export function calculateTopicMastery(
  topic: Topic,
  results: AssessmentResult[],
  assessments: Assessment[],
): TopicMastery {
  const assessmentDates = new Map(assessments.map((assessment) => [assessment.id, assessment.date]));
  const evidence = results
    .flatMap((result) =>
      result.topicScores
        .filter((topicScore) => topicScore.topicId === topic.id)
        .map((topicScore) => ({ score: topicScore.score, date: assessmentDates.get(result.assessmentId) ?? "" })),
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  if (evidence.length === 0) {
    return { topicId: topic.id, topicName: topic.name, subjectKey: topic.subjectKey, paper: topic.paper ?? 1, score: 0, band: "Needs attention", evidenceCount: 0 };
  }

  const weights = evidence.map((_, index) => Math.max(1, 4 - index));
  const weightedScore = evidence.reduce((sum, item, index) => sum + item.score * weights[index], 0);
  const score = Math.round(weightedScore / weights.reduce((sum, weight) => sum + weight, 0));

  return {
    topicId: topic.id,
    topicName: topic.name,
    subjectKey: topic.subjectKey,
    paper: topic.paper ?? 1,
    score,
    band: masteryBand(score),
    evidenceCount: evidence.length,
  };
}

export function estimateGrade(percentage: number): number {
  const boundaries = [20, 30, 40, 50, 58, 66, 74, 82];
  return Math.min(9, Math.max(1, boundaries.filter((boundary) => percentage >= boundary).length + 1));
}
