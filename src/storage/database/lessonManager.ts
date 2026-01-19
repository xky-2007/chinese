import { eq, and, SQL } from "drizzle-orm";
import { getDb } from "coze-coding-dev-sdk";
import {
  lessons,
  previewLists,
  previewQuestions,
  insertLessonSchema,
  insertPreviewListSchema,
  insertPreviewQuestionSchema,
} from "./shared/schema";
import type {
  Lesson,
  InsertLesson,
  PreviewList,
  InsertPreviewList,
  PreviewQuestion,
  InsertPreviewQuestion,
} from "./shared/schema";

export class LessonManager {
  // ==================== 课文管理 ====================
  async createLesson(data: InsertLesson): Promise<Lesson> {
    const db = await getDb();
    const validated = insertLessonSchema.parse(data);
    const [lesson] = await db.insert(lessons).values(validated).returning();
    return lesson;
  }

  async getLessons(): Promise<Lesson[]> {
    const db = await getDb();
    return db.select().from(lessons);
  }

  async getLessonById(id: string): Promise<Lesson | null> {
    const db = await getDb();
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson || null;
  }

  async deleteLesson(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(lessons).where(eq(lessons.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // ==================== 预习清单管理 ====================
  async createPreviewList(data: InsertPreviewList): Promise<PreviewList> {
    const db = await getDb();
    const validated = insertPreviewListSchema.parse(data);
    const [item] = await db.insert(previewLists).values(validated).returning();
    return item;
  }

  async getPreviewListsByLesson(lessonId: string): Promise<PreviewList[]> {
    const db = await getDb();
    return db
      .select()
      .from(previewLists)
      .where(eq(previewLists.lessonId, lessonId));
  }

  async updatePreviewListCompleted(
    id: string,
    completed: boolean
  ): Promise<PreviewList | null> {
    const db = await getDb();
    const [item] = await db
      .update(previewLists)
      .set({ completed })
      .where(eq(previewLists.id, id))
      .returning();
    return item || null;
  }

  async deletePreviewList(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(previewLists).where(eq(previewLists.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // ==================== 预习疑问管理 ====================
  async createPreviewQuestion(
    data: InsertPreviewQuestion
  ): Promise<PreviewQuestion> {
    const db = await getDb();
    const validated = insertPreviewQuestionSchema.parse(data);
    const [question] = await db.insert(previewQuestions).values(validated).returning();
    return question;
  }

  async getPreviewQuestionsByLesson(
    lessonId: string
  ): Promise<PreviewQuestion[]> {
    const db = await getDb();
    return db
      .select()
      .from(previewQuestions)
      .where(eq(previewQuestions.lessonId, lessonId));
  }

  async deletePreviewQuestion(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(previewQuestions).where(eq(previewQuestions.id, id));
    return (result.rowCount ?? 0) > 0;
  }
}

export const lessonManager = new LessonManager();
