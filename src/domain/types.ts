export type SubjectKey = "physics" | "chemistry" | "biology";
export type MasteryBand = "Secure" | "Developing" | "Needs attention";
export type HomeworkStatus = "completed" | "due" | "overdue";
export type InterventionStatus = "On track" | "Watch" | "Priority";
export type AcademicYear = "2024-2025" | "2025-2026";
export type ExamSkillKey = "calculation-working" | "units-and-equations" | "written-response-structure" | "command-words" | "time-management" | "checking-answers";
export type ExamSkillStatus = "Needs practice" | "Developing" | "Secure";
export type ExamPaper = 1 | 2 | "cross-paper";
export type ConfidenceLevel = 1 | 2 | 3 | 4 | 5;
export type ExamPriority = "secure" | "build confidence" | "priority practice";

export interface User {
  id: string;
  name: string;
  role: "student" | "teacher";
}

export interface Student {
  id: string;
  userId: string;
  yearGroup: 11;
}

export interface Teacher {
  id: string;
  userId: string;
  subjectKeys: SubjectKey[];
}

export interface ScienceClass {
  id: string;
  name: string;
  yearGroup: 11;
  teacherId: string;
}

export interface ClassMembership {
  classId: string;
  studentId: string;
}

export interface Subject {
  key: SubjectKey;
  name: string;
}

export interface Topic {
  id: string;
  subjectKey: SubjectKey;
  paper?: 1 | 2;
  name: string;
}

export interface GradeTarget {
  studentId: string;
  subjectKey: SubjectKey;
  grade: number;
}

export interface Assessment {
  id: string;
  title: string;
  subjectKey: SubjectKey;
  date: string;
  maxScore: number;
  assessmentType?: "mock" | "paper" | "topic-test";
  paper?: 1 | 2;
  topicIds?: string[];
}

export interface AssessmentResult {
  id: string;
  assessmentId: string;
  studentId: string;
  score: number;
  topicScores: { topicId: string; score: number }[];
}

export interface Homework {
  id: string;
  title: string;
  subjectKey: SubjectKey;
  topicIds: string[];
  dueDate: string;
}

export interface HomeworkAssignment {
  homeworkId: string;
  studentId: string;
  status: HomeworkStatus;
  completedAt?: string;
}

export interface StudentLearningProfile {
  studentId: string;
  preferredSessionMinutes: number;
  availableDays: string[];
  preferredMethods: string[];
  motivationStyle: string;
  subjectEnjoyment: Record<SubjectKey, number>;
  confidence: Record<SubjectKey, number>;
  teacherCoachNote: string;
}

export interface HistoricalAssessment {
  id: string;
  title: string;
  subjectKey: SubjectKey;
  date: string;
  score: number;
  paperFocus: "Paper 1" | "Paper 2 introduction";
  topicNames: string[];
}

export interface HistoricalSubjectRecord {
  subjectKey: SubjectKey;
  endOfYearScore: number;
  assessments: HistoricalAssessment[];
}

export interface AcademicYearRecord {
  studentId: string;
  academicYear: AcademicYear;
  yearGroup: 10 | 11;
  subjects: HistoricalSubjectRecord[];
}

export interface ExamSkillObservation {
  id: string;
  studentId: string;
  academicYear: AcademicYear;
  date: string;
  subjectKey: SubjectKey;
  skillKey: ExamSkillKey;
  status: ExamSkillStatus;
  source: "assessment";
  evidence: string;
  visibility: "student-parent-teacher" | "teacher-only";
}

export interface StudySessionSummary {
  id: string;
  studentId: string;
  subjectKey: SubjectKey;
  topic: string;
  practised: string;
  misconception: string;
  evidenceOfUnderstanding: string;
  nextStep: string;
  confidence: "low" | "medium" | "high";
  completed: boolean;
  source: "dashboard" | "custom-gpt";
  confirmedByStudent: true;
  createdAt: string;
}

export interface CurriculumSpecification {
  id: string;
  examBoard: string;
  qualification: string;
  code: string;
  subjectKey: SubjectKey;
  version: string;
  sourceUrl: string;
  retrievedAt: string;
}

export interface SpecificationPoint {
  id: string;
  specificationId: string;
  examBoard: string;
  qualification: string;
  specificationCode: string;
  subjectKey: SubjectKey;
  paper: ExamPaper;
  topic: string;
  subtopic: string;
  statement: string;
  tier: "Foundation" | "Higher" | "both" | "not applicable";
  requiredPracticalTags: string[];
  mathematicalTags: string[];
  workingScientificallyTags: string[];
  sourceUrl: string;
  sourceSection: string;
  curriculumVersion: string;
  retrievedAt: string;
  topicId?: string;
}

export interface SpecificationSubPoint {
  id: string;
  specificationPointId: string;
  subjectKey: SubjectKey;
  specificationCode: string;
  paper: 1 | 2;
  statement: string;
  sourceSection: string;
}

export interface StudentSpecificationEnrollment {
  id: string;
  studentId: string;
  subjectKey: SubjectKey;
  specificationId: string;
}

export interface UpcomingExam {
  id: string;
  title: string;
  date: string;
  classId?: string;
  studentId?: string;
  examBoard: string;
  specificationCode: string;
  subjectKey: SubjectKey;
  paper: 1 | 2;
  teacherId: string;
  teacherInstructions?: string;
  assessmentType: "mock" | "end-of-topic test" | "homework test" | "required practical" | "other";
}

export interface UpcomingExamSpecificationPoint {
  examId: string;
  specificationPointId: string;
  subSpecificationPointIds?: string[];
}

export interface TopicConfidence {
  id: string;
  studentId: string;
  specificationPointId: string;
  level: ConfidenceLevel;
  recordedAt: string;
  source: "self-reported";
}

export interface TeacherUpdate {
  id: string;
  authorTeacherId: string;
  studentId?: string;
  classId?: string;
  examId?: string;
  subjectKey: SubjectKey;
  message: string;
  specificationPointIds: string[];
  createdAt: string;
  visibility: "student-and-parent" | "student-only" | "teacher-only";
}

export interface Database {
  users: User[];
  students: Student[];
  teachers: Teacher[];
  classes: ScienceClass[];
  classMemberships: ClassMembership[];
  subjects: Subject[];
  topics: Topic[];
  targets: GradeTarget[];
  assessments: Assessment[];
  assessmentResults: AssessmentResult[];
  homework: Homework[];
  homeworkAssignments: HomeworkAssignment[];
  learningProfiles: StudentLearningProfile[];
  academicYearRecords: AcademicYearRecord[];
  examSkillObservations: ExamSkillObservation[];
  studySessionSummaries: StudySessionSummary[];
  curriculumSpecifications: CurriculumSpecification[];
  specificationPoints: SpecificationPoint[];
  specificationSubPoints?: SpecificationSubPoint[];
  studentSpecificationEnrollments: StudentSpecificationEnrollment[];
  upcomingExams: UpcomingExam[];
  upcomingExamSpecificationPoints: UpcomingExamSpecificationPoint[];
  topicConfidence: TopicConfidence[];
  teacherUpdates: TeacherUpdate[];
}

export interface TopicMastery {
  topicId: string;
  topicName: string;
  subjectKey: SubjectKey;
  paper?: 1 | 2;
  score: number;
  band: MasteryBand;
  evidenceCount: number;
}

export interface SubjectProgress {
  subjectKey: SubjectKey;
  subjectName: string;
  targetGrade: number;
  estimatedGrade: number;
  averageScore: number;
  mastery: number;
  topics: TopicMastery[];
  papers: Array<{ paper: 1 | 2; mastery: number; averageScore: number; topics: TopicMastery[] }>;
}
