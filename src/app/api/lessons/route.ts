import { NextRequest, NextResponse } from 'next/server';
import { lessonManager } from '@/storage/database';

// GET /api/lessons - 获取所有课文
export async function GET() {
  try {
    const lessons = await lessonManager.getLessons();
    return NextResponse.json(lessons);
  } catch (error) {
    console.error('Error fetching lessons:', error);
    return NextResponse.json({ error: 'Failed to fetch lessons' }, { status: 500 });
  }
}

// POST /api/lessons - 创建新课文
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const lesson = await lessonManager.createLesson(data);
    return NextResponse.json(lesson, { status: 201 });
  } catch (error) {
    console.error('Error creating lesson:', error);
    return NextResponse.json({ error: 'Failed to create lesson' }, { status: 500 });
  }
}
