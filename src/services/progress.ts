import { randomUUID } from "node:crypto";
import { calculateTopicMastery, estimateGrade } from "@/domain/mastery";
import type {
  AssessmentResult,
  Database,
  ExamSkillStatus,
  HomeworkStatus,
  InterventionStatus,
  SubjectKey,
  SubjectProgress,
  StudySessionSummary,
  TopicMastery,
} from "@/domain/types";
import { progressRepository, type ProgressRepository } from "@/data/repository";

export class NotFoundError extends Error {}
export class ValidationError extends Error {}

const average = (values: number[]) =>
  values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : 0;

function studentName(database: Database, studentId: string): string {
  const student = database.students.find((item) => item.id === studentId);
  const user = student && database.users.find((item) => item.id === student.userId);
  if (!student || !user) throw new NotFoundError("Student not found");
  return user.name;
}

function buildSubjectProgress(database: Database, studentId: string, subjectKey: SubjectKey): SubjectProgress {
  const subject = database.subjects.find((item) => item.key === subjectKey);
  const topics = database.topics.filter((topic) => topic.subjectKey === subjectKey);
  const assessments = database.assessments.filter((assessment) => assessment.subjectKey === subjectKey);
  const assessmentIds = new Set(assessments.map((assessment) => assessment.id));
  const results = database.assessmentResults.filter(
    (result) => result.studentId === studentId && assessmentIds.has(result.assessmentId),
  );
  const topicMastery = topics.map((topic) => calculateTopicMastery(topic, results, assessments));
  const averageScore = average(results.map((result) => result.score));
  return {
    subjectKey,
    subjectName: subject?.name ?? subjectKey,
    targetGrade: database.targets.find((target) => target.studentId === studentId && target.subjectKey === subjectKey)?.grade ?? 0,
    estimatedGrade: estimateGrade(averageScore),
    averageScore,
    mastery: average(topicMastery.map((topic) => topic.score)),
    topics: topicMastery,
    papers: ([1, 2] as const).map((paper) => {
      const paperTopics = topicMastery.filter((topic) => topic.paper === paper);
      const paperAssessmentIds = new Set(assessments.filter((assessment) => assessment.paper === paper || assessment.topicIds?.some((topicId) => paperTopics.some((topic) => topic.topicId === topicId))).map((assessment) => assessment.id));
      const paperResults = results.filter((result) => paperAssessmentIds.has(result.assessmentId));
      return { paper, mastery: average(paperTopics.map((topic) => topic.score)), averageScore: average(paperResults.map((result) => result.score)), topics: paperTopics };
    }),
  };
}

function intervention(subjects: SubjectProgress[], overdueCount: number): InterventionStatus {
  const largestGap = Math.max(...subjects.map((subject) => subject.targetGrade - subject.estimatedGrade));
  if (largestGap >= 2 || overdueCount >= 2) return "Priority";
  if (largestGap >= 1 || overdueCount === 1) return "Watch";
  return "On track";
}

function skillLevel(status: ExamSkillStatus): number {
  return status === "Secure" ? 2 : status === "Developing" ? 1 : 0;
}

function buildLearningHistory(database: Database, studentId: string, currentSubjects: SubjectProgress[], includeTeacherOnly = false) {
  const year10 = database.academicYearRecords.find((record) => record.studentId === studentId && record.academicYear === "2024-2025");
  const subjectGrowth = currentSubjects.map((subject) => {
    const year10Score = year10?.subjects.find((item) => item.subjectKey === subject.subjectKey)?.endOfYearScore ?? 0;
    return { subjectKey: subject.subjectKey, subjectName: subject.subjectName, year10Score, year11Score: subject.averageScore, change: subject.averageScore - year10Score };
  });
  const visibleSkills = database.examSkillObservations.filter((item) => item.studentId === studentId && (includeTeacherOnly || item.visibility === "student-parent-teacher"));
  const skillGrowth = visibleSkills.filter((item) => item.academicYear === "2025-2026").map((current) => {
    const previous = visibleSkills.find((item) => item.academicYear === "2024-2025" && item.subjectKey === current.subjectKey && item.skillKey === current.skillKey);
    return { subjectKey: current.subjectKey, skillKey: current.skillKey, year10Status: previous?.status, year11Status: current.status, trend: previous ? skillLevel(current.status) - skillLevel(previous.status) : 0, evidence: current.evidence };
  });
  const strongestGrowth = [...subjectGrowth].sort((left, right) => right.change - left.change)[0];
  const continuingFocus = [...subjectGrowth].sort((left, right) => left.year11Score - right.year11Score)[0];
  return {
    academicYears: [...(year10 ? [{ academicYear: year10.academicYear, yearGroup: year10.yearGroup, subjects: year10.subjects }] : []), { academicYear: "2025-2026" as const, yearGroup: 11 as const, subjects: currentSubjects.map((subject) => ({ subjectKey: subject.subjectKey, endOfYearScore: subject.averageScore, assessments: [] })) }],
    subjectGrowth,
    skillGrowth,
    studySessions: database.studySessionSummaries.filter((session) => session.studentId === studentId).sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
    summary: strongestGrowth && continuingFocus ? `Since Year 10, the clearest score growth is in ${strongestGrowth.subjectName} (${strongestGrowth.year10Score}% to ${strongestGrowth.year11Score}%). The most useful current focus is ${continuingFocus.subjectName} (${continuingFocus.year11Score}% recent evidence).` : "There is not yet enough multi-year evidence to summarise progress.",
  };
}

export async function listStudents(repository: ProgressRepository = progressRepository) {
  const db = await repository.getDatabase();
  return db.students.map((student) => ({
    id: student.id,
    name: studentName(db, student.id),
    yearGroup: student.yearGroup,
    class: db.classes.find((classItem) =>
      db.classMemberships.some((membership) => membership.classId === classItem.id && membership.studentId === student.id),
    )?.name,
  }));
}

export async function getStudentProgress(studentId: string, repository: ProgressRepository = progressRepository) {
  const db = await repository.getDatabase();
  const student = db.students.find((item) => item.id === studentId);
  if (!student) throw new NotFoundError("Student not found");
  const classMembership = db.classMemberships.find((item) => item.studentId === studentId);
  const classItem = db.classes.find((item) => item.id === classMembership?.classId);
  const subjects = db.subjects.map((subject) => buildSubjectProgress(db, studentId, subject.key));
  const results = db.assessmentResults
    .filter((result) => result.studentId === studentId)
    .map((result) => {
      const assessment = db.assessments.find((item) => item.id === result.assessmentId);
      return { ...result, title: assessment?.title ?? "Assessment", date: assessment?.date ?? "", subjectKey: assessment?.subjectKey ?? "physics" };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
  const homework = db.homeworkAssignments
    .filter((assignment) => assignment.studentId === studentId)
    .map((assignment) => ({ ...assignment, ...db.homework.find((item) => item.id === assignment.homeworkId) }))
    .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
  const allTopics = subjects.flatMap((subject) => subject.topics);
  const recommended = [...allTopics]
    .sort((a, b) => {
      const aHomework = homework.some((item) => item.status !== "completed" && item.topicIds?.includes(a.topicId)) ? 12 : 0;
      const bHomework = homework.some((item) => item.status !== "completed" && item.topicIds?.includes(b.topicId)) ? 12 : 0;
      return a.score - aHomework - (b.score - bHomework);
    })
    .slice(0, 3)
    .map((topic) => ({
      ...topic,
      reason: homework.some((item) => item.status !== "completed" && item.topicIds?.includes(topic.topicId))
        ? `Your mastery is ${topic.score}% and this topic appears in upcoming work.`
        : `This is one of your lowest recent mastery scores at ${topic.score}%.`,
    }));
  const overdueCount = homework.filter((item) => item.status === "overdue").length;

  return {
    student: { id: student.id, name: studentName(db, studentId), yearGroup: student.yearGroup, className: classItem?.name ?? "Unassigned" },
    overallProgress: average(subjects.map((subject) => subject.mastery)),
    subjects,
    recentAssessments: results,
    homework,
    recommended,
    intervention: intervention(subjects, overdueCount),
    learningHistory: buildLearningHistory(db, studentId, subjects),
  };
}

export async function getStudentCoachContext(studentId: string, repository: ProgressRepository = progressRepository) {
  const [progress, db] = await Promise.all([getStudentProgress(studentId, repository), repository.getDatabase()]);
  const learningProfile = db.learningProfiles.find((profile) => profile.studentId === studentId);
  if (!learningProfile) throw new NotFoundError("Student learning profile not found");
  return { ...progress, learningProfile };
}

export async function getTeacherStudentRecord(studentId: string, repository: ProgressRepository = progressRepository) {
  return getStudentCoachContext(studentId, repository);
}

export async function getStudent(studentId: string, repository: ProgressRepository = progressRepository) {
  const progress = await getStudentProgress(studentId, repository);
  return { ...progress.student, intervention: progress.intervention };
}

export async function listClasses(repository: ProgressRepository = progressRepository) {
  const db = await repository.getDatabase();
  return db.classes.map((classItem) => ({
    ...classItem,
    studentCount: db.classMemberships.filter((item) => item.classId === classItem.id).length,
    teacherName: db.users.find((user) => user.id === db.teachers.find((teacher) => teacher.id === classItem.teacherId)?.userId)?.name,
  }));
}

export async function getClass(classId: string, repository: ProgressRepository = progressRepository) {
  const classes = await listClasses(repository);
  const classItem = classes.find((item) => item.id === classId);
  if (!classItem) throw new NotFoundError("Class not found");
  return classItem;
}

export async function getClassInsights(classId: string, repository: ProgressRepository = progressRepository) {
  const db = await repository.getDatabase();
  const classItem = db.classes.find((item) => item.id === classId);
  if (!classItem) throw new NotFoundError("Class not found");
  const studentIds = db.classMemberships.filter((item) => item.classId === classId).map((item) => item.studentId);
  const progress = await Promise.all(studentIds.map((studentId) => getStudentProgress(studentId, repository)));
  const rows = progress.map((item) => {
    const latest = item.recentAssessments[0];
    const overdue = item.homework.filter((homework) => homework.status === "overdue").length;
    return {
      studentId: item.student.id,
      name: item.student.name,
      targetGrade: Math.round(average(item.subjects.map((subject) => subject.targetGrade))),
      estimatedGrade: Math.round(average(item.subjects.map((subject) => subject.estimatedGrade))),
      recentScore: latest?.score ?? 0,
      homeworkStatus: overdue ? `${overdue} overdue` : "Up to date",
      intervention: item.intervention,
      subjects: item.subjects,
    };
  });
  const subjectPerformance = db.subjects.map((subject) => ({
    subjectKey: subject.key,
    name: subject.name,
    average: average(rows.map((row) => row.subjects.find((item) => item.subjectKey === subject.key)?.averageScore ?? 0)),
  }));
  const topicHeatmap = db.topics.map((topic) => ({
    topicId: topic.id,
    name: topic.name,
    subjectKey: topic.subjectKey,
    mastery: average(progress.flatMap((item) => item.subjects.flatMap((subject) => subject.topics)).filter((item) => item.topicId === topic.id).map((item) => item.score)),
  }));
  const completed = db.homeworkAssignments.filter((item) => studentIds.includes(item.studentId) && item.status === "completed").length;
  const totalAssignments = db.homeworkAssignments.filter((item) => studentIds.includes(item.studentId)).length;
  const homeworkAssignments = db.homeworkAssignments.filter((item) => studentIds.includes(item.studentId));
  const priorityStudents = progress
    .map((item) => {
      const topic = item.recommended[0];
      return {
        studentId: item.student.id,
        name: item.student.name,
        intervention: item.intervention,
        outstandingCount: item.homework.filter((homework) => homework.status !== "completed").length,
        lowestTopic: topic ? { subjectKey: topic.subjectKey, name: topic.topicName, score: topic.score } : undefined,
      };
    })
    .sort((left, right) => (right.intervention === "Priority" ? 1 : 0) - (left.intervention === "Priority" ? 1 : 0) || (left.lowestTopic?.score ?? 100) - (right.lowestTopic?.score ?? 100))
    .slice(0, 4);
  const latestAssessments = db.subjects.map((subject) => {
    const assessment = db.assessments.filter((item) => item.subjectKey === subject.key).sort((left, right) => right.date.localeCompare(left.date))[0];
    const scores = assessment ? db.assessmentResults.filter((result) => result.assessmentId === assessment.id && studentIds.includes(result.studentId)).map((result) => result.score) : [];
    return { subjectKey: subject.key, subjectName: subject.name, title: assessment?.title ?? "No assessment", date: assessment?.date ?? "", averageScore: average(scores), studentCount: scores.length };
  });
  return {
    class: { id: classItem.id, name: classItem.name, yearGroup: classItem.yearGroup },
    metrics: {
      totalStudents: rows.length,
      classAverage: average(rows.map((row) => row.recentScore)),
      homeworkCompletionRate: totalAssignments ? Math.round((completed / totalAssignments) * 100) : 0,
      belowTarget: rows.filter((row) => row.estimatedGrade < row.targetGrade).length,
      overdueHomework: homeworkAssignments.filter((item) => item.status === "overdue").length,
      outstandingHomework: homeworkAssignments.filter((item) => item.status !== "completed").length,
      priorityStudents: rows.filter((row) => row.intervention === "Priority").length,
    },
    subjectPerformance,
    topicHeatmap,
    students: rows,
    priorityStudents,
    latestAssessments,
  };
}

export async function getTeacherClassCoachContext(classId: string, repository: ProgressRepository = progressRepository) {
  const [insights, db] = await Promise.all([getClassInsights(classId, repository), repository.getDatabase()]);
  const studentIds = new Set(insights.students.map((student) => student.studentId));
  return {
    ...insights,
    learningProfiles: db.learningProfiles.filter((profile) => studentIds.has(profile.studentId)),
    longitudinalRecords: insights.students.map((student) => ({ studentId: student.studentId, history: buildLearningHistory(db, student.studentId, student.subjects, true) })),
  };
}

export async function getTeacherTutorContext(teacherId: string, repository: ProgressRepository = progressRepository) {
  const database = await repository.getDatabase();
  const teacher = database.teachers.find((item) => item.id === teacherId);
  if (!teacher) throw new NotFoundError("Teacher not found");
  const classItem = database.classes.find((item) => item.teacherId === teacherId) ?? database.classes[0];
  if (!classItem) throw new NotFoundError("Teacher class not found");
  const context = await getTeacherClassCoachContext(classItem.id, repository);
  const allowedSubjects = new Set(teacher.subjectKeys);
  const students = context.students.map((student) => {
    const subjects = student.subjects.filter((subject) => allowedSubjects.has(subject.subjectKey));
    return {
      ...student,
      subjects,
      targetGrade: Math.round(average(subjects.map((subject) => subject.targetGrade))),
      estimatedGrade: Math.round(average(subjects.map((subject) => subject.estimatedGrade))),
      recentScore: average(subjects.map((subject) => subject.averageScore)),
    };
  });
  return {
    ...context,
    metrics: {
      ...context.metrics,
      belowTarget: students.filter((student) => student.estimatedGrade < student.targetGrade).length,
      priorityStudents: students.filter((student) => student.intervention === "Priority").length,
    },
    subjectPerformance: context.subjectPerformance.filter((subject) => allowedSubjects.has(subject.subjectKey)),
    topicHeatmap: context.topicHeatmap.filter((topic) => allowedSubjects.has(topic.subjectKey)),
    students,
    priorityStudents: context.priorityStudents.filter((student) => !student.lowestTopic || allowedSubjects.has(student.lowestTopic.subjectKey)),
    latestAssessments: context.latestAssessments.filter((assessment) => allowedSubjects.has(assessment.subjectKey)),
    learningProfiles: context.learningProfiles.filter((profile) => students.some((student) => student.studentId === profile.studentId)).map((profile) => ({ ...profile, teacherCoachNote: "" })),
    longitudinalRecords: context.longitudinalRecords.map((record) => ({
      ...record,
      history: {
        ...record.history,
        academicYears: record.history.academicYears.map((year) => ({ ...year, subjects: year.subjects.filter((subject) => allowedSubjects.has(subject.subjectKey)) })),
        subjectGrowth: record.history.subjectGrowth.filter((subject) => allowedSubjects.has(subject.subjectKey)),
        skillGrowth: record.history.skillGrowth.filter((skill) => allowedSubjects.has(skill.subjectKey)),
        studySessions: record.history.studySessions.filter((session) => allowedSubjects.has(session.subjectKey)),
      },
    })),
    allowedSubjects: teacher.subjectKeys,
  };
}

export async function getParentOverview(studentId: string, repository: ProgressRepository = progressRepository) {
  const progress = await getStudentProgress(studentId, repository);
  const priority = progress.recommended[0];
  return {
    ...progress,
    upcomingAssessments: progress.subjects.map((subject, index) => ({ subjectName: subject.subjectName, paper: index % 2 === 0 ? 1 : 2, date: ["2026-07-28", "2026-08-04", "2026-08-11"][index], focus: subject.topics.slice().sort((a, b) => a.score - b.score)[0]?.topicName ?? "Course review" })),
    parentSummary: `The clearest next step is ${priority?.topicName ?? "a focused science review"}.`,
  };
}

export async function getClassStudents(classId: string, repository: ProgressRepository = progressRepository) {
  const insights = await getClassInsights(classId, repository);
  return insights.students;
}

export async function addAssessmentResult(
  studentId: string,
  input: { assessmentId?: unknown; score?: unknown; topicScores?: unknown },
  repository: ProgressRepository = progressRepository,
) {
  const db = await repository.getDatabase();
  if (!db.students.some((student) => student.id === studentId)) throw new NotFoundError("Student not found");
  if (typeof input.assessmentId !== "string" || !db.assessments.some((assessment) => assessment.id === input.assessmentId)) {
    throw new ValidationError("assessmentId must identify an existing assessment");
  }
  if (typeof input.score !== "number" || input.score < 0 || input.score > 100) {
    throw new ValidationError("score must be a number from 0 to 100");
  }
  if (!Array.isArray(input.topicScores) || !input.topicScores.every((item) => {
    if (typeof item !== "object" || item === null) return false;
    const candidate = item as Record<string, unknown>;
    return typeof candidate.topicId === "string" && typeof candidate.score === "number" && candidate.score >= 0 && candidate.score <= 100;
  })) throw new ValidationError("topicScores must contain valid topicId and score values");
  const result: AssessmentResult = {
    id: randomUUID(),
    assessmentId: input.assessmentId,
    studentId,
    score: input.score,
    topicScores: input.topicScores as AssessmentResult["topicScores"],
  };
  return repository.addAssessmentResult(result);
}

export async function addConfirmedStudySession(
  studentId: string,
  input: { subjectKey?: unknown; topic?: unknown; practised?: unknown; misconception?: unknown; evidenceOfUnderstanding?: unknown; nextStep?: unknown; confidence?: unknown; completed?: unknown; source?: unknown },
  repository: ProgressRepository = progressRepository,
) {
  const database = await repository.getDatabase();
  if (!database.students.some((student) => student.id === studentId)) throw new NotFoundError("Student not found");
  const fields = ["topic", "practised", "misconception", "evidenceOfUnderstanding", "nextStep"] as const;
  if (!input.subjectKey || typeof input.subjectKey !== "string" || !["physics", "chemistry", "biology"].includes(input.subjectKey)) throw new ValidationError("subjectKey must be a science subject");
  if (!fields.every((field) => typeof input[field] === "string" && (input[field] as string).trim().length > 0 && (input[field] as string).length <= 500)) throw new ValidationError("study summary fields must be non-empty text up to 500 characters");
  if (input.confidence !== "low" && input.confidence !== "medium" && input.confidence !== "high") throw new ValidationError("confidence must be low, medium or high");
  if (typeof input.completed !== "boolean") throw new ValidationError("completed must be true or false");
  if (input.source !== "dashboard" && input.source !== "custom-gpt") throw new ValidationError("source must be dashboard or custom-gpt");
  const summary: StudySessionSummary = {
    id: randomUUID(), studentId, subjectKey: input.subjectKey as SubjectKey, topic: (input.topic as string).trim(), practised: (input.practised as string).trim(), misconception: (input.misconception as string).trim(), evidenceOfUnderstanding: (input.evidenceOfUnderstanding as string).trim(), nextStep: (input.nextStep as string).trim(), confidence: input.confidence, completed: input.completed, source: input.source, confirmedByStudent: true, createdAt: new Date().toISOString(),
  };
  return repository.addStudySessionSummary(summary);
}

export async function patchHomework(
  homeworkId: string,
  input: { studentId?: unknown; status?: unknown },
  repository: ProgressRepository = progressRepository,
) {
  const statuses: HomeworkStatus[] = ["completed", "due", "overdue"];
  if (typeof input.studentId !== "string") throw new ValidationError("studentId is required");
  if (typeof input.status !== "string" || !statuses.includes(input.status as HomeworkStatus)) {
    throw new ValidationError("status must be completed, due, or overdue");
  }
  try {
    await repository.updateHomeworkStatus(homeworkId, input.studentId, input.status as HomeworkStatus);
  } catch (error) {
    if (error instanceof Error && error.message === "HOMEWORK_ASSIGNMENT_NOT_FOUND") throw new NotFoundError("Homework assignment not found");
    throw error;
  }
  return { homeworkId, studentId: input.studentId, status: input.status };
}

export type StudentProgressView = Awaited<ReturnType<typeof getStudentProgress>>;
export type TeacherStudentRecordView = Awaited<ReturnType<typeof getTeacherStudentRecord>>;
export type ClassInsightsView = Awaited<ReturnType<typeof getClassInsights>>;
export type TeacherClassCoachContext = Awaited<ReturnType<typeof getTeacherClassCoachContext>>;
export type { TopicMastery };
