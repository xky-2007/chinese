import { eq, and, SQL } from "drizzle-orm";
import { getDb } from "coze-coding-dev-sdk";
import {
  reviewTasks,
  mistakes,
  insertReviewTaskSchema,
  insertMistakeSchema,
} from "./shared/schema";
import type {
  ReviewTask,
  InsertReviewTask,
  Mistake,
  InsertMistake,
} from "./shared/schema";

export class ReviewManager {
  // ==================== 复习任务管理 ====================
  async createReviewTask(data: InsertReviewTask): Promise<ReviewTask> {
    const db = await getDb();
    const validated = insertReviewTaskSchema.parse(data);
    const [task] = await db.insert(reviewTasks).values(validated).returning();
    return task;
  }

  async getReviewTasksByLesson(lessonId: string): Promise<ReviewTask[]> {
    const db = await getDb();
    return db
      .select()
      .from(reviewTasks)
      .where(eq(reviewTasks.lessonId, lessonId));
  }

  async updateReviewTaskCompleted(
    id: string,
    completed: boolean
  ): Promise<ReviewTask | null> {
    const db = await getDb();
    const [task] = await db
      .update(reviewTasks)
      .set({
        completed,
        completedAt: completed ? new Date() : null,
      })
      .where(eq(reviewTasks.id, id))
      .returning();
    return task || null;
  }

  async deleteReviewTask(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(reviewTasks).where(eq(reviewTasks.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // ==================== 错题管理 ====================
  async createMistake(data: InsertMistake): Promise<Mistake> {
    const db = await getDb();
    const validated = insertMistakeSchema.parse(data);
    const [mistake] = await db.insert(mistakes).values(validated).returning();
    return mistake;
  }

  async getMistakesByLesson(lessonId: string): Promise<Mistake[]> {
    const db = await getDb();
    return db
      .select()
      .from(mistakes)
      .where(eq(mistakes.lessonId, lessonId));
  }

  async getMistakesByType(type: string): Promise<Mistake[]> {
    const db = await getDb();
    return db.select().from(mistakes).where(eq(mistakes.type, type));
  }

  async updateMistakeReviewed(id: string, reviewed: boolean): Promise<Mistake | null> {
    const db = await getDb();
    const [mistake] = await db
      .update(mistakes)
      .set({ reviewed })
      .where(eq(mistakes.id, id))
      .returning();
    return mistake || null;
  }

  async deleteMistake(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(mistakes).where(eq(mistakes.id, id));
    return (result.rowCount ?? 0) > 0;
  }
}

export const reviewManager = new ReviewManager();
