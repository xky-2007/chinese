import { pgTable, text, varchar, timestamp, boolean, jsonb, index } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createSchemaFactory } from "drizzle-zod";
import { z } from "zod";

// Schema factory with date coercion
const { createInsertSchema: createCoercedInsertSchema } = createSchemaFactory({
  coerce: { date: true },
});

// ==================== 课文表 ====================
export const lessons = pgTable(
  "lessons",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    title: varchar("title", { length: 255 }).notNull(),
    author: varchar("author", { length: 128 }).notNull(),
    category: varchar("category", { length: 50 }).notNull(),
    content: text("content"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    titleIdx: index("lessons_title_idx").on(table.title),
  })
);

export const insertLessonSchema = createCoercedInsertSchema(lessons).pick({
  title: true,
  author: true,
  category: true,
  content: true,
});

export type Lesson = typeof lessons.$inferSelect;
export type InsertLesson = z.infer<typeof insertLessonSchema>;

// ==================== 预习清单表 ====================
export const previewLists = pgTable(
  "preview_lists",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    lessonId: varchar("lesson_id", { length: 36 }).notNull(),
    taskText: text("task_text").notNull(),
    completed: boolean("completed").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    lessonIdIdx: index("preview_lists_lesson_id_idx").on(table.lessonId),
  })
);

export const insertPreviewListSchema = createCoercedInsertSchema(previewLists).pick({
  lessonId: true,
  taskText: true,
  completed: true,
});

export type PreviewList = typeof previewLists.$inferSelect;
export type InsertPreviewList = z.infer<typeof insertPreviewListSchema>;

// ==================== 预习疑问表 ====================
export const previewQuestions = pgTable(
  "preview_questions",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    lessonId: varchar("lesson_id", { length: 36 }),
    question: text("question").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    lessonIdIdx: index("preview_questions_lesson_id_idx").on(table.lessonId),
  })
);

export const insertPreviewQuestionSchema = createCoercedInsertSchema(previewQuestions).pick({
  lessonId: true,
  question: true,
});

export type PreviewQuestion = typeof previewQuestions.$inferSelect;
export type InsertPreviewQuestion = z.infer<typeof insertPreviewQuestionSchema>;

// ==================== 课堂笔记表 ====================
export const notes = pgTable(
  "notes",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    lessonId: varchar("lesson_id", { length: 36 }),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => ({
    lessonIdIdx: index("notes_lesson_id_idx").on(table.lessonId),
  })
);

export const insertNoteSchema = createCoercedInsertSchema(notes).pick({
  lessonId: true,
  content: true,
});

export type Note = typeof notes.$inferSelect;
export type InsertNote = z.infer<typeof insertNoteSchema>;

// ==================== 重点标记表 ====================
export const markedTexts = pgTable(
  "marked_texts",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    lessonId: varchar("lesson_id", { length: 36 }),
    text: text("text").notNull(),
    type: varchar("type", { length: 50 }).notNull(),
    color: varchar("color", { length: 50 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    lessonIdIdx: index("marked_texts_lesson_id_idx").on(table.lessonId),
    typeIdx: index("marked_texts_type_idx").on(table.type),
  })
);

export const insertMarkedTextSchema = createCoercedInsertSchema(markedTexts).pick({
  lessonId: true,
  text: true,
  type: true,
  color: true,
});

export type MarkedText = typeof markedTexts.$inferSelect;
export type InsertMarkedText = z.infer<typeof insertMarkedTextSchema>;

// ==================== 问答记录表 ====================
export const qaRecords = pgTable(
  "qa_records",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    lessonId: varchar("lesson_id", { length: 36 }),
    question: text("question").notNull(),
    answers: jsonb("answers").default(sql`'[]'::jsonb`).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    lessonIdIdx: index("qa_records_lesson_id_idx").on(table.lessonId),
  })
);

export const insertQARecordSchema = createCoercedInsertSchema(qaRecords).pick({
  lessonId: true,
  question: true,
  answers: true,
});

export type QARecord = typeof qaRecords.$inferSelect;
export type InsertQARecord = z.infer<typeof insertQARecordSchema>;

// ==================== 复习任务表 ====================
export const reviewTasks = pgTable(
  "review_tasks",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    lessonId: varchar("lesson_id", { length: 36 }),
    taskText: text("task_text").notNull(),
    completed: boolean("completed").default(false).notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    lessonIdIdx: index("review_tasks_lesson_id_idx").on(table.lessonId),
  })
);

export const insertReviewTaskSchema = createCoercedInsertSchema(reviewTasks).pick({
  lessonId: true,
  taskText: true,
  completed: true,
  completedAt: true,
});

export type ReviewTask = typeof reviewTasks.$inferSelect;
export type InsertReviewTask = z.infer<typeof insertReviewTaskSchema>;

// ==================== 错题表 ====================
export const mistakes = pgTable(
  "mistakes",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    lessonId: varchar("lesson_id", { length: 36 }),
    question: text("question").notNull(),
    answer: text("answer").notNull(),
    type: varchar("type", { length: 50 }).notNull(),
    color: varchar("color", { length: 50 }).notNull(),
    reviewed: boolean("reviewed").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    lessonIdIdx: index("mistakes_lesson_id_idx").on(table.lessonId),
    typeIdx: index("mistakes_type_idx").on(table.type),
  })
);

export const insertMistakeSchema = createCoercedInsertSchema(mistakes).pick({
  lessonId: true,
  question: true,
  answer: true,
  type: true,
  color: true,
  reviewed: true,
});

export type Mistake = typeof mistakes.$inferSelect;
export type InsertMistake = z.infer<typeof insertMistakeSchema>;




