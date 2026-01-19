import { eq, and, SQL } from "drizzle-orm";
import { getDb } from "coze-coding-dev-sdk";
import { qaRecords, insertQARecordSchema } from "./shared/schema";
import type { QARecord, InsertQARecord } from "./shared/schema";

export class QAManager {
  async createQARecord(data: InsertQARecord): Promise<QARecord> {
    const db = await getDb();
    const validated = insertQARecordSchema.parse(data);
    const [qa] = await db.insert(qaRecords).values(validated).returning();
    return qa;
  }

  async getQARecordsByLesson(lessonId: string): Promise<QARecord[]> {
    const db = await getDb();
    return db
      .select()
      .from(qaRecords)
      .where(eq(qaRecords.lessonId, lessonId));
  }

  async getQARecordById(id: string): Promise<QARecord | null> {
    const db = await getDb();
    const [qa] = await db.select().from(qaRecords).where(eq(qaRecords.id, id));
    return qa || null;
  }

  async addAnswer(
    qaId: string,
    answer: { text: string; time: string }
  ): Promise<QARecord | null> {
    const db = await getDb();
    const existing = await this.getQARecordById(qaId);
    if (!existing) return null;

    const updatedAnswers = [...(existing.answers as any[]), answer];
    const [qa] = await db
      .update(qaRecords)
      .set({ answers: updatedAnswers as any })
      .where(eq(qaRecords.id, qaId))
      .returning();
    return qa || null;
  }

  async deleteQARecord(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(qaRecords).where(eq(qaRecords.id, id));
    return (result.rowCount ?? 0) > 0;
  }
}

export const qaManager = new QAManager();
