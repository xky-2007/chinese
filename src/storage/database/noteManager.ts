import { eq, and, SQL } from "drizzle-orm";
import { getDb } from "coze-coding-dev-sdk";
import {
  notes,
  markedTexts,
  insertNoteSchema,
  insertMarkedTextSchema,
} from "./shared/schema";
import type {
  Note,
  InsertNote,
  MarkedText,
  InsertMarkedText,
} from "./shared/schema";

export class NoteManager {
  // ==================== 课堂笔记管理 ====================
  async createNote(data: InsertNote): Promise<Note> {
    const db = await getDb();
    const validated = insertNoteSchema.parse(data);
    const [note] = await db.insert(notes).values(validated).returning();
    return note;
  }

  async getNotesByLesson(lessonId: string): Promise<Note[]> {
    const db = await getDb();
    return db.select().from(notes).where(eq(notes.lessonId, lessonId));
  }

  async getNoteById(id: string): Promise<Note | null> {
    const db = await getDb();
    const [note] = await db.select().from(notes).where(eq(notes.id, id));
    return note || null;
  }

  async updateNote(id: string, content: string): Promise<Note | null> {
    const db = await getDb();
    const [note] = await db
      .update(notes)
      .set({ content, updatedAt: new Date() })
      .where(eq(notes.id, id))
      .returning();
    return note || null;
  }

  async deleteNote(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(notes).where(eq(notes.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // ==================== 重点标记管理 ====================
  async createMarkedText(data: InsertMarkedText): Promise<MarkedText> {
    const db = await getDb();
    const validated = insertMarkedTextSchema.parse(data);
    const [markedText] = await db.insert(markedTexts).values(validated).returning();
    return markedText;
  }

  async getMarkedTextsByLesson(lessonId: string): Promise<MarkedText[]> {
    const db = await getDb();
    return db
      .select()
      .from(markedTexts)
      .where(eq(markedTexts.lessonId, lessonId));
  }

  async getMarkedTextsByType(type: string): Promise<MarkedText[]> {
    const db = await getDb();
    return db.select().from(markedTexts).where(eq(markedTexts.type, type));
  }

  async deleteMarkedText(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(markedTexts).where(eq(markedTexts.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async deleteMarkedTextsByLesson(lessonId: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(markedTexts).where(eq(markedTexts.lessonId, lessonId));
    return (result.rowCount ?? 0) > 0;
  }
}

export const noteManager = new NoteManager();
