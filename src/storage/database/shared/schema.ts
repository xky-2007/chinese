import { pgTable, index, varchar, text, timestamp, boolean, jsonb, integer } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const lessons = pgTable("lessons", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	title: varchar({ length: 255 }).notNull(),
	author: varchar({ length: 128 }).notNull(),
	category: varchar({ length: 50 }).notNull(),
	content: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("lessons_title_idx").using("btree", table.title.asc().nullsLast().op("text_ops")),
]);

export const markedTexts = pgTable("marked_texts", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	lessonId: varchar("lesson_id", { length: 36 }),
	text: text().notNull(),
	type: varchar({ length: 50 }).notNull(),
	color: varchar({ length: 50 }).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("marked_texts_lesson_id_idx").using("btree", table.lessonId.asc().nullsLast().op("text_ops")),
	index("marked_texts_type_idx").using("btree", table.type.asc().nullsLast().op("text_ops")),
]);

export const mistakes = pgTable("mistakes", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	lessonId: varchar("lesson_id", { length: 36 }),
	question: text().notNull(),
	answer: text().notNull(),
	reviewed: boolean().default(false).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("mistakes_lesson_id_idx").using("btree", table.lessonId.asc().nullsLast().op("text_ops")),
]);

export const notes = pgTable("notes", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	lessonId: varchar("lesson_id", { length: 36 }),
	content: text().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("notes_lesson_id_idx").using("btree", table.lessonId.asc().nullsLast().op("text_ops")),
]);

export const previewLists = pgTable("preview_lists", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	lessonId: varchar("lesson_id", { length: 36 }).notNull(),
	taskText: text("task_text").notNull(),
	completed: boolean().default(false).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("preview_lists_lesson_id_idx").using("btree", table.lessonId.asc().nullsLast().op("text_ops")),
]);

export const previewQuestions = pgTable("preview_questions", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	lessonId: varchar("lesson_id", { length: 36 }),
	question: text().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("preview_questions_lesson_id_idx").using("btree", table.lessonId.asc().nullsLast().op("text_ops")),
]);

export const qaRecords = pgTable("qa_records", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	lessonId: varchar("lesson_id", { length: 36 }),
	question: text().notNull(),
	answers: jsonb().default([]).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("qa_records_lesson_id_idx").using("btree", table.lessonId.asc().nullsLast().op("text_ops")),
]);

export const reviewTasks = pgTable("review_tasks", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	lessonId: varchar("lesson_id", { length: 36 }),
	taskText: text("task_text").notNull(),
	completed: boolean().default(false).notNull(),
	completedAt: timestamp("completed_at", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("review_tasks_lesson_id_idx").using("btree", table.lessonId.asc().nullsLast().op("text_ops")),
]);

// ==================== 生字词表 ====================
export const vocabulary = pgTable("vocabulary", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	lessonId: varchar("lesson_id", { length: 36 }).notNull(),
	word: varchar({ length: 50 }).notNull(),
	pinyin: varchar({ length: 100 }),
	meaning: text().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("vocabulary_lesson_id_idx").using("btree", table.lessonId.asc().nullsLast().op("text_ops")),
]);

// ==================== 知识点表 ====================
export const knowledgePoints = pgTable("knowledge_points", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	lessonId: varchar("lesson_id", { length: 36 }).notNull(),
	type: varchar({ length: 50 }).notNull(), // 重要观点、文学手法、语言特色、背景知识、关键语句
	content: text().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("knowledge_points_lesson_id_idx").using("btree", table.lessonId.asc().nullsLast().op("text_ops")),
	index("knowledge_points_type_idx").using("btree", table.type.asc().nullsLast().op("text_ops")),
]);

// ==================== 作者创作背景表 ====================
export const authorBackgrounds = pgTable("author_backgrounds", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	lessonId: varchar("lesson_id", { length: 36 }).notNull(),
	content: text().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("author_backgrounds_lesson_id_idx").using("btree", table.lessonId.asc().nullsLast().op("text_ops")),
]);

// ==================== 人物形象分析表 ====================
export const characterAnalyses = pgTable("character_analyses", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	lessonId: varchar("lesson_id", { length: 36 }).notNull(),
	characterName: varchar({ length: 100 }).notNull(),
	analysis: text().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("character_analyses_lesson_id_idx").using("btree", table.lessonId.asc().nullsLast().op("text_ops")),
	index("character_analyses_character_name_idx").using("btree", table.characterName.asc().nullsLast().op("text_ops")),
]);

// ==================== 阅读理解题表 ====================
export const readingQuestions = pgTable("reading_questions", {
	id: varchar({ length: 36 }).default(gen_random_uuid()).primaryKey().notNull(),
	lessonId: varchar("lesson_id", { length: 36 }).notNull(),
	questionNumber: integer().notNull(),
	type: varchar({ length: 20 }).notNull(), // 选择题、简答题
	content: text().notNull(),
	options: jsonb().default([]).notNull(), // 选择题选项
	answer: text().notNull(),
	explanation: text().notNull(),
	points: text(), // 采分点（简答题）
	abilityLevel: varchar({ length: 20 }).notNull(), // B(理解)、C(分析综合)、D(鉴赏评价)、F(探究)
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("reading_questions_lesson_id_idx").using("btree", table.lessonId.asc().nullsLast().op("text_ops")),
	index("reading_questions_question_number_idx").using("btree", table.questionNumber.asc().nullsLast().op("text_ops")),
]);
