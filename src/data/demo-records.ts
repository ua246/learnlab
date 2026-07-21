import type { AcademicYearRecord, Database, ExamSkillKey, ExamSkillObservation, ExamSkillStatus, Homework, StudentLearningProfile, SubjectKey, Topic } from "@/domain/types";
import { aqaSeparateSciencePoints, aqaSeparateScienceSpecifications, aqaSeparateScienceSubPoints } from "@/data/curriculum";

const paperTopics: Array<Pick<Topic, "id" | "subjectKey" | "name" | "paper">> = [
  { id: "p-energy", subjectKey: "physics", paper: 1, name: "Energy" },
  { id: "p-electricity", subjectKey: "physics", paper: 1, name: "Electricity" },
  { id: "p-particles", subjectKey: "physics", paper: 1, name: "Particle model of matter" },
  { id: "p-atomic", subjectKey: "physics", paper: 1, name: "Atomic structure" },
  { id: "p-forces", subjectKey: "physics", paper: 2, name: "Forces" },
  { id: "p-waves", subjectKey: "physics", paper: 2, name: "Waves" },
  { id: "p-magnetism", subjectKey: "physics", paper: 2, name: "Magnetism and electromagnetism" },
  { id: "p-space", subjectKey: "physics", paper: 2, name: "Space physics" },
  { id: "c-atomic", subjectKey: "chemistry", paper: 1, name: "Atomic structure and the periodic table" },
  { id: "c-bonding", subjectKey: "chemistry", paper: 1, name: "Bonding, structure and properties" },
  { id: "c-quant", subjectKey: "chemistry", paper: 1, name: "Quantitative chemistry" },
  { id: "c-changes", subjectKey: "chemistry", paper: 1, name: "Chemical changes" },
  { id: "c-rates", subjectKey: "chemistry", paper: 2, name: "Rates of reaction" },
  { id: "c-organic", subjectKey: "chemistry", paper: 2, name: "Organic chemistry" },
  { id: "c-analysis", subjectKey: "chemistry", paper: 2, name: "Chemical analysis" },
  { id: "c-atmosphere", subjectKey: "chemistry", paper: 2, name: "Chemistry of the atmosphere" },
  { id: "b-cells", subjectKey: "biology", paper: 1, name: "Cell biology" },
  { id: "b-organisation", subjectKey: "biology", paper: 1, name: "Organisation" },
  { id: "b-infection", subjectKey: "biology", paper: 1, name: "Infection and response" },
  { id: "b-bioenergetics", subjectKey: "biology", paper: 1, name: "Bioenergetics" },
  { id: "b-homeostasis", subjectKey: "biology", paper: 2, name: "Homeostasis and response" },
  { id: "b-inheritance", subjectKey: "biology", paper: 2, name: "Inheritance, variation and evolution" },
  { id: "b-ecology", subjectKey: "biology", paper: 2, name: "Ecology" },
];

const profiles: StudentLearningProfile[] = [
  { studentId: "s1", preferredSessionMinutes: 50, availableDays: ["Tuesday", "Thursday", "Sunday"], preferredMethods: ["Exam questions", "Flashcards"], motivationStyle: "Likes a clear challenge and visible progress.", subjectEnjoyment: { physics: 4, chemistry: 3, biology: 4 }, confidence: { physics: 4, chemistry: 2, biology: 3 }, teacherCoachNote: "Prefers one target at a time; encourage quantitative chemistry practice without overloading." },
  { studentId: "s2", preferredSessionMinutes: 25, availableDays: ["Monday", "Wednesday", "Saturday"], preferredMethods: ["Worked examples", "Short retrieval quizzes"], motivationStyle: "Benefits from a quick first win and a short finish line.", subjectEnjoyment: { physics: 2, chemistry: 2, biology: 3 }, confidence: { physics: 2, chemistry: 1, biology: 3 }, teacherCoachNote: "Use short, structured sessions. Check understanding after every worked example." },
  { studentId: "s3", preferredSessionMinutes: 45, availableDays: ["Tuesday", "Friday", "Sunday"], preferredMethods: ["Notes", "Exam questions"], motivationStyle: "Responds well to stretch questions once the foundation is secure.", subjectEnjoyment: { physics: 3, chemistry: 4, biology: 4 }, confidence: { physics: 3, chemistry: 4, biology: 3 }, teacherCoachNote: "Confident in chemistry; revisit biology homeostasis with retrieval before moving on." },
  { studentId: "s4", preferredSessionMinutes: 20, availableDays: ["Monday", "Thursday", "Saturday"], preferredMethods: ["Video recap", "One-question-at-a-time practice"], motivationStyle: "Needs a calm, achievable start and specific encouragement for effort.", subjectEnjoyment: { physics: 2, chemistry: 2, biology: 2 }, confidence: { physics: 1, chemistry: 1, biology: 2 }, teacherCoachNote: "Keep tasks small and concrete. Prioritise electricity, quantitative chemistry and homeostasis." },
  { studentId: "s5", preferredSessionMinutes: 60, availableDays: ["Tuesday", "Thursday", "Sunday"], preferredMethods: ["Past-paper questions", "Teaching it back"], motivationStyle: "Enjoys difficult questions and independent extension.", subjectEnjoyment: { physics: 4, chemistry: 4, biology: 4 }, confidence: { physics: 4, chemistry: 3, biology: 4 }, teacherCoachNote: "Use challenge tasks after core retrieval; quantitative chemistry remains the most useful gap." },
  { studentId: "s6", preferredSessionMinutes: 35, availableDays: ["Monday", "Wednesday", "Friday"], preferredMethods: ["Flashcards", "Dual-coded notes"], motivationStyle: "Prefers predictable routines and a visible checklist.", subjectEnjoyment: { physics: 3, chemistry: 3, biology: 2 }, confidence: { physics: 2, chemistry: 2, biology: 2 }, teacherCoachNote: "Build confidence through spaced retrieval, then apply ideas to one exam question." },
  { studentId: "s7", preferredSessionMinutes: 40, availableDays: ["Tuesday", "Saturday", "Sunday"], preferredMethods: ["Exam questions", "Mind maps"], motivationStyle: "Works best with a choice between two useful tasks.", subjectEnjoyment: { physics: 3, chemistry: 4, biology: 3 }, confidence: { physics: 3, chemistry: 3, biology: 2 }, teacherCoachNote: "Use quantitative chemistry and homeostasis as focused next steps." },
  { studentId: "s8", preferredSessionMinutes: 25, availableDays: ["Monday", "Thursday", "Sunday"], preferredMethods: ["Worked examples", "Flashcards"], motivationStyle: "Needs frequent feedback and benefits from seeing improvement in small steps.", subjectEnjoyment: { physics: 2, chemistry: 2, biology: 3 }, confidence: { physics: 1, chemistry: 1, biology: 2 }, teacherCoachNote: "Avoid long task lists. Start with core recall and build to one application question." },
  { studentId: "s9", preferredSessionMinutes: 75, availableDays: ["Wednesday", "Friday", "Sunday"], preferredMethods: ["Past papers", "Teaching it back"], motivationStyle: "Self-motivated; appreciates ambitious, precise targets.", subjectEnjoyment: { physics: 4, chemistry: 4, biology: 5 }, confidence: { physics: 5, chemistry: 4, biology: 5 }, teacherCoachNote: "Use extension and synoptic questions; quantitative chemistry is strong but still the relative gap." },
  { studentId: "s10", preferredSessionMinutes: 30, availableDays: ["Tuesday", "Thursday", "Saturday"], preferredMethods: ["Short notes", "Retrieval quizzes"], motivationStyle: "Responds to a practical, time-boxed plan.", subjectEnjoyment: { physics: 3, chemistry: 3, biology: 3 }, confidence: { physics: 2, chemistry: 2, biology: 2 }, teacherCoachNote: "Work from familiar examples toward calculation questions; keep the next action explicit." },
];

const subjectPrefix: Record<SubjectKey, string> = { physics: "Physics", chemistry: "Chemistry", biology: "Biology" };
const year10Topics: Record<SubjectKey, { paper1: string[]; paper2: string[] }> = {
  physics: { paper1: ["Energy", "Electricity", "Particle model", "Atomic structure"], paper2: ["Forces introduction"] },
  chemistry: { paper1: ["Atomic structure", "Bonding", "Quantitative chemistry", "Chemical changes"], paper2: ["Rates of reaction introduction"] },
  biology: { paper1: ["Cell biology", "Organisation", "Infection and response", "Bioenergetics"], paper2: ["Homeostasis introduction"] },
};

function clamp(value: number) { return Math.max(18, Math.min(98, Math.round(value))); }

function recentSubjectScore(database: Database, studentId: string, subjectKey: SubjectKey): number {
  const ids = new Set(database.assessments.filter((assessment) => assessment.subjectKey === subjectKey).map((assessment) => assessment.id));
  const result = database.assessmentResults.filter((item) => item.studentId === studentId && ids.has(item.assessmentId)).sort((a, b) => b.id.localeCompare(a.id))[0];
  return result?.score ?? 55;
}

function statusFor(score: number): ExamSkillStatus {
  return score >= 70 ? "Secure" : score >= 50 ? "Developing" : "Needs practice";
}

function year11SubjectScore(database: Database, studentId: string, subjectKey: SubjectKey): number {
  const assessments = database.assessments.filter((assessment) => assessment.subjectKey === subjectKey);
  const dates = new Map(assessments.map((assessment) => [assessment.id, assessment.date]));
  return database.assessmentResults
    .filter((result) => result.studentId === studentId && dates.has(result.assessmentId))
    .sort((left, right) => (dates.get(right.assessmentId) ?? "").localeCompare(dates.get(left.assessmentId) ?? ""))[0]?.score ?? 55;
}

function buildYear10Records(database: Database): AcademicYearRecord[] {
  return database.students.map((student, studentIndex) => ({
    studentId: student.id,
    academicYear: "2024-2025",
    yearGroup: 10,
    subjects: (Object.keys(subjectPrefix) as SubjectKey[]).map((subjectKey, subjectIndex) => {
      const year11Score = year11SubjectScore(database, student.id, subjectKey);
      const endOfYearScore = clamp(year11Score - 7 - ((studentIndex + subjectIndex) % 4));
      const topics = year10Topics[subjectKey];
      const assessmentScores = [clamp(endOfYearScore - 9), clamp(endOfYearScore - 4), endOfYearScore];
      return {
        subjectKey,
        endOfYearScore,
        assessments: [
          { id: `y10-${student.id}-${subjectKey}-autumn`, title: `${subjectPrefix[subjectKey]} Year 10 Paper 1 foundations`, subjectKey, date: "2024-10-18", score: assessmentScores[0], paperFocus: "Paper 1" as const, topicNames: topics.paper1.slice(0, 2) },
          { id: `y10-${student.id}-${subjectKey}-spring`, title: `${subjectPrefix[subjectKey]} Year 10 Paper 1 topic check`, subjectKey, date: "2025-02-14", score: assessmentScores[1], paperFocus: "Paper 1" as const, topicNames: topics.paper1.slice(2) },
          { id: `y10-${student.id}-${subjectKey}-summer`, title: `${subjectPrefix[subjectKey]} Year 10 summer review`, subjectKey, date: "2025-06-20", score: assessmentScores[2], paperFocus: "Paper 2 introduction" as const, topicNames: [...topics.paper1.slice(0, 2), ...topics.paper2] },
        ],
      };
    }),
  }));
}

function buildExamSkillObservations(database: Database, year10Records: AcademicYearRecord[]): ExamSkillObservation[] {
  const skills: Array<{ subjectKey: SubjectKey; skillKey: ExamSkillKey; label: string }> = [
    { subjectKey: "physics", skillKey: "calculation-working", label: "calculation setup and working" },
    { subjectKey: "chemistry", skillKey: "units-and-equations", label: "units and equation use" },
    { subjectKey: "biology", skillKey: "written-response-structure", label: "written-answer structure" },
  ];
  return database.students.flatMap((student) => skills.flatMap(({ subjectKey, skillKey, label }) => {
    const year10Score = year10Records.find((record) => record.studentId === student.id)?.subjects.find((subject) => subject.subjectKey === subjectKey)?.endOfYearScore ?? 0;
    const year11Score = year11SubjectScore(database, student.id, subjectKey);
    return [
      { id: `skill-y10-${student.id}-${skillKey}`, studentId: student.id, academicYear: "2024-2025" as const, date: "2025-06-20", subjectKey, skillKey, status: statusFor(year10Score), source: "assessment" as const, evidence: `Year 10 summer review: ${year10Score}% in ${label}.`, visibility: "student-parent-teacher" as const },
      { id: `skill-y11-${student.id}-${skillKey}`, studentId: student.id, academicYear: "2025-2026" as const, date: "2026-06-27", subjectKey, skillKey, status: statusFor(year11Score), source: "assessment" as const, evidence: `Year 11 recent assessment evidence: ${year11Score}% in ${label}.`, visibility: "student-parent-teacher" as const },
    ];
  }));
}

function addTopicTests(database: Database) {
  const existing = new Set(database.assessments.map((assessment) => assessment.id));
  const dates = ["2026-01-16", "2026-02-13", "2026-03-13", "2026-04-17", "2026-05-15", "2026-06-12", "2026-07-03", "2026-07-15"];
  paperTopics.forEach((topic, index) => {
    const id = `tt-${topic.id}`;
    if (!existing.has(id)) {
      database.assessments.push({ id, title: `${subjectPrefix[topic.subjectKey]} ${topic.paper} topic test: ${topic.name}`, subjectKey: topic.subjectKey, date: dates[index % dates.length], maxScore: 30, assessmentType: "topic-test", paper: topic.paper, topicIds: [topic.id] });
    }
    database.students.forEach((student, studentIndex) => {
      if (database.assessmentResults.some((result) => result.id === `tr-${student.id}-${topic.id}`)) return;
      const base = recentSubjectScore(database, student.id, topic.subjectKey);
      const variation = ((studentIndex * 7 + index * 11) % 17) - 8;
      const focusPenalty = topic.id.includes("quant") || topic.id.includes("electricity") || topic.id.includes("homeostasis") ? -4 : 0;
      const score = clamp(base + variation + focusPenalty);
      database.assessmentResults.push({ id: `tr-${student.id}-${topic.id}`, assessmentId: id, studentId: student.id, score, topicScores: [{ topicId: topic.id, score }] });
    });
  });
}

function addHomeworkHistory(database: Database) {
  const extra: Homework[] = [
    { id: "h5", title: "Energy stores retrieval", subjectKey: "physics", topicIds: ["p-energy"], dueDate: "2026-05-06" },
    { id: "h6", title: "Bonding vocabulary quiz", subjectKey: "chemistry", topicIds: ["c-bonding"], dueDate: "2026-05-27" },
    { id: "h7", title: "Cell biology exam-practice set", subjectKey: "biology", topicIds: ["b-cells"], dueDate: "2026-06-05" },
    { id: "h8", title: "Waves required-practical review", subjectKey: "physics", topicIds: ["p-waves"], dueDate: "2026-06-20" },
    { id: "h9", title: "Organic chemistry retrieval", subjectKey: "chemistry", topicIds: ["c-organic"], dueDate: "2026-06-28" },
    { id: "h10", title: "Inheritance flashcard check", subjectKey: "biology", topicIds: ["b-inheritance"], dueDate: "2026-07-08" },
  ];
  extra.forEach((item, homeworkIndex) => {
    if (!database.homework.some((existing) => existing.id === item.id)) database.homework.push(item);
    database.students.forEach((student, studentIndex) => {
      if (database.homeworkAssignments.some((assignment) => assignment.homeworkId === item.id && assignment.studentId === student.id)) return;
      const overdue = (studentIndex + homeworkIndex) % 9 === 0;
      database.homeworkAssignments.push({ homeworkId: item.id, studentId: student.id, status: overdue ? "overdue" : "completed", completedAt: overdue ? undefined : item.dueDate });
    });
  });
}

export function enrichDemoDatabase(database: Database): Database {
  const byId = new Map(paperTopics.map((topic) => [topic.id, topic]));
  database.topics = paperTopics.map((topic) => ({ ...topic }));
  database.assessments = database.assessments.map((assessment) => ({
    ...assessment,
    assessmentType: assessment.title.toLowerCase().includes("mock") ? "mock" : "paper",
    paper: assessment.title.includes("Physics") || assessment.title.includes("Chemistry") || assessment.title.includes("Biology") ? (assessment.title.includes("summer") ? 2 : 1) : undefined,
    topicIds: assessment.topicIds ?? database.assessmentResults.filter((result) => result.assessmentId === assessment.id).flatMap((result) => result.topicScores.map((score) => score.topicId)),
  }));
  database.assessmentResults = database.assessmentResults.map((result) => ({ ...result, topicScores: result.topicScores.filter((score) => byId.has(score.topicId)) }));
  addTopicTests(database);
  addHomeworkHistory(database);
  database.learningProfiles = profiles.map((profile) => ({ ...profile }));
  database.academicYearRecords = buildYear10Records(database);
  database.examSkillObservations = buildExamSkillObservations(database, database.academicYearRecords);
  database.studySessionSummaries ??= [];
  database.curriculumSpecifications ??= aqaSeparateScienceSpecifications.map((item) => ({ ...item }));
  database.specificationPoints ??= aqaSeparateSciencePoints.map((item) => ({ ...item, requiredPracticalTags: [...item.requiredPracticalTags], mathematicalTags: [...item.mathematicalTags], workingScientificallyTags: [...item.workingScientificallyTags] }));
  database.specificationSubPoints ??= aqaSeparateScienceSubPoints.map((item) => ({ ...item }));
  database.studentSpecificationEnrollments ??= database.students.flatMap((student) => database.curriculumSpecifications.map((specification) => ({
    id: `enrol-${student.id}-${specification.code}`, studentId: student.id, subjectKey: specification.subjectKey, specificationId: specification.id,
  })));
  database.upcomingExams ??= [
    { id: "exam-physics-p1", title: "Physics Paper 1 end-of-topic test", date: "2026-07-28", classId: "c1", examBoard: "AQA", specificationCode: "8463", subjectKey: "physics", paper: 1, teacherId: "t3", assessmentType: "end-of-topic test", teacherInstructions: "Bring a calculator and show all working with units." },
    { id: "exam-chemistry-p2", title: "Chemistry Paper 2 preparation test", date: "2026-08-04", classId: "c1", examBoard: "AQA", specificationCode: "8462", subjectKey: "chemistry", paper: 2, teacherId: "t1", assessmentType: "mock", teacherInstructions: "Use precise chemical vocabulary in extended responses." },
    { id: "exam-biology-p1", title: "Biology Paper 1 assessment", date: "2026-08-11", classId: "c1", examBoard: "AQA", specificationCode: "8461", subjectKey: "biology", paper: 1, teacherId: "t2", assessmentType: "end-of-topic test" },
    { id: "exam-physics-p2-unlinked", title: "Physics Paper 2 planning check", date: "2026-08-18", classId: "c1", examBoard: "AQA", specificationCode: "8463", subjectKey: "physics", paper: 2, teacherId: "t3", assessmentType: "other" },
  ];
  database.upcomingExamSpecificationPoints ??= [
    { examId: "exam-physics-p1", specificationPointId: "aqa-8463-4-1" }, { examId: "exam-physics-p1", specificationPointId: "aqa-8463-4-2" }, { examId: "exam-physics-p1", specificationPointId: "aqa-8463-4-3" },
    { examId: "exam-chemistry-p2", specificationPointId: "aqa-8462-4-6" }, { examId: "exam-chemistry-p2", specificationPointId: "aqa-8462-4-8" },
    { examId: "exam-biology-p1", specificationPointId: "aqa-8461-4-1" }, { examId: "exam-biology-p1", specificationPointId: "aqa-8461-4-4" },
  ];
  database.topicConfidence ??= database.students.flatMap((student, studentIndex) => database.upcomingExamSpecificationPoints.map((link, pointIndex) => ({
    id: `confidence-${student.id}-${link.specificationPointId}`, studentId: student.id, specificationPointId: link.specificationPointId,
    level: (((studentIndex + pointIndex) % 5) + 1) as 1 | 2 | 3 | 4 | 5, recordedAt: "2026-07-20", source: "self-reported" as const,
  }))).filter((item) => !(item.studentId === "s2" && item.specificationPointId === "aqa-8461-4-4"));
  database.teacherUpdates ??= [
    { id: "update-physics-p1", authorTeacherId: "t3", classId: "c1", examId: "exam-physics-p1", subjectKey: "physics", message: "Revise circuit symbols, power calculations and energy transfers; show units on every calculation.", specificationPointIds: ["aqa-8463-4-1", "aqa-8463-4-2"], createdAt: "2026-07-20", visibility: "student-and-parent" },
    { id: "update-chemistry-p2", authorTeacherId: "t1", classId: "c1", examId: "exam-chemistry-p2", subjectKey: "chemistry", message: "Practise using evidence to explain conclusions in chemical-analysis questions.", specificationPointIds: ["aqa-8462-4-8"], createdAt: "2026-07-20", visibility: "student-only" },
    { id: "update-physics-private", authorTeacherId: "t3", studentId: "s4", examId: "exam-physics-p1", subjectKey: "physics", message: "Teacher planning note: offer a quiet check-in before the test.", specificationPointIds: ["aqa-8463-4-2"], createdAt: "2026-07-20", visibility: "teacher-only" },
  ];
  return database;
}
