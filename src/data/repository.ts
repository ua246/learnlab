import { promises as fs } from "node:fs";
import path from "node:path";
import type { AssessmentResult, Database, HomeworkStatus, StudySessionSummary, TeacherUpdate, UpcomingExam, UpcomingExamSpecificationPoint } from "@/domain/types";
import { enrichDemoDatabase } from "@/data/demo-records";

export class PersistenceError extends Error {}

export interface ProgressRepository {
  getDatabase(): Promise<Database>;
  addAssessmentResult(result: AssessmentResult): Promise<AssessmentResult>;
  updateHomeworkStatus(homeworkId: string, studentId: string, status: HomeworkStatus): Promise<void>;
  addStudySessionSummary(summary: StudySessionSummary): Promise<StudySessionSummary>;
  saveUpcomingExam(exam: UpcomingExam, links: UpcomingExamSpecificationPoint[]): Promise<UpcomingExam>;
  saveTeacherUpdate(update: TeacherUpdate): Promise<TeacherUpdate>;
}

export class JsonProgressRepository implements ProgressRepository {
  constructor(private readonly filePath = path.join(process.cwd(), "data", "seed.json")) {}

  async getDatabase(): Promise<Database> {
    const persisted = await this.readRedis();
    if (persisted) {
      try {
        return enrichDemoDatabase(persisted);
      } catch {
        // The demo schema has evolved during Build Week. Do not let an older
        // or incomplete shared record lock every fictional user out; recover
        // from the committed demo record instead.
      }
    }
    const contents = await fs.readFile(this.filePath, "utf8");
    return enrichDemoDatabase(JSON.parse(contents) as Database);
  }

  private redisConfiguration() { const url = process.env.UPSTASH_REDIS_REST_URL; const token = process.env.UPSTASH_REDIS_REST_TOKEN; return url && token ? { url: url.replace(/\/$/, ""), token } : null; }
  private async readRedis(): Promise<Database | null> { const config = this.redisConfiguration(); if (!config) return null; try { const response = await fetch(`${config.url}/get/learnlab:fictional-demo:database`, { headers: { Authorization: `Bearer ${config.token}` }, cache: "no-store" }); const payload = await response.json() as { result?: string | null }; return typeof payload.result === "string" ? JSON.parse(payload.result) as Database : null; } catch { return null; } }
  private async writeRedis(database: Database): Promise<boolean> {
    const config = this.redisConfiguration();
    if (!config) return false;
    try {
      // Send the complete Redis command in the POST body. This avoids placing a
      // full demo database in the URL and is the documented Upstash REST shape.
      const response = await fetch(config.url, {
        method: "POST",
        headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
        body: JSON.stringify(["SET", "learnlab:fictional-demo:database", JSON.stringify(database)]),
      });
      const payload = await response.json().catch(() => null) as { result?: unknown; error?: unknown } | null;
      if (!response.ok || payload?.result !== "OK") throw new PersistenceError("The shared demo record store did not accept this change.");
      return true;
    } catch (error) {
      if (error instanceof PersistenceError) throw error;
      throw new PersistenceError("The shared demo record store is temporarily unavailable.");
    }
  }

  private async save(database: Database): Promise<void> {
    if (await this.writeRedis(database)) return;
    if (process.env.VERCEL) throw new PersistenceError("Demo record saving is not configured for this deployment. Add the Upstash Redis environment variables and redeploy.");
    const temporaryPath = `${this.filePath}.tmp`;
    try {
      await fs.writeFile(temporaryPath, `${JSON.stringify(database, null, 2)}\n`, "utf8");
      await fs.rename(temporaryPath, this.filePath);
    } catch {
      throw new PersistenceError("The local demo record could not be saved.");
    }
  }

  async addAssessmentResult(result: AssessmentResult): Promise<AssessmentResult> {
    const database = await this.getDatabase();
    database.assessmentResults.push(result);
    await this.save(database);
    return result;
  }

  async updateHomeworkStatus(homeworkId: string, studentId: string, status: HomeworkStatus): Promise<void> {
    const database = await this.getDatabase();
    const assignment = database.homeworkAssignments.find(
      (item) => item.homeworkId === homeworkId && item.studentId === studentId,
    );
    if (!assignment) throw new Error("HOMEWORK_ASSIGNMENT_NOT_FOUND");
    assignment.status = status;
    assignment.completedAt = status === "completed" ? new Date().toISOString().slice(0, 10) : undefined;
    await this.save(database);
  }

  async addStudySessionSummary(summary: StudySessionSummary): Promise<StudySessionSummary> {
    const database = await this.getDatabase();
    database.studySessionSummaries.push(summary);
    await this.save(database);
    return summary;
  }

  async saveUpcomingExam(exam: UpcomingExam, links: UpcomingExamSpecificationPoint[]): Promise<UpcomingExam> {
    const database = await this.getDatabase();
    const index = database.upcomingExams.findIndex((item) => item.id === exam.id);
    if (index === -1) database.upcomingExams.push(exam); else database.upcomingExams[index] = exam;
    database.upcomingExamSpecificationPoints = database.upcomingExamSpecificationPoints.filter((item) => item.examId !== exam.id);
    database.upcomingExamSpecificationPoints.push(...links);
    await this.save(database);
    return exam;
  }

  async saveTeacherUpdate(update: TeacherUpdate): Promise<TeacherUpdate> {
    const database = await this.getDatabase();
    const index = database.teacherUpdates.findIndex((item) => item.id === update.id);
    if (index === -1) database.teacherUpdates.push(update); else database.teacherUpdates[index] = update;
    await this.save(database);
    return update;
  }
}

export const progressRepository: ProgressRepository = new JsonProgressRepository();
