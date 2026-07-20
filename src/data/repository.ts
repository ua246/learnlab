import { promises as fs } from "node:fs";
import path from "node:path";
import type { AssessmentResult, Database, HomeworkStatus, StudySessionSummary } from "@/domain/types";
import { enrichDemoDatabase } from "@/data/demo-records";

export interface ProgressRepository {
  getDatabase(): Promise<Database>;
  addAssessmentResult(result: AssessmentResult): Promise<AssessmentResult>;
  updateHomeworkStatus(homeworkId: string, studentId: string, status: HomeworkStatus): Promise<void>;
  addStudySessionSummary(summary: StudySessionSummary): Promise<StudySessionSummary>;
}

export class JsonProgressRepository implements ProgressRepository {
  constructor(private readonly filePath = path.join(process.cwd(), "data", "seed.json")) {}

  async getDatabase(): Promise<Database> {
    const contents = await fs.readFile(this.filePath, "utf8");
    return enrichDemoDatabase(JSON.parse(contents) as Database);
  }

  private async save(database: Database): Promise<void> {
    const temporaryPath = `${this.filePath}.tmp`;
    await fs.writeFile(temporaryPath, `${JSON.stringify(database, null, 2)}\n`, "utf8");
    await fs.rename(temporaryPath, this.filePath);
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
}

export const progressRepository: ProgressRepository = new JsonProgressRepository();
