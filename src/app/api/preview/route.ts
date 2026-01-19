import { NextRequest, NextResponse } from 'next/server';
import { lessonManager } from '@/storage/database';

// GET /api/preview?lessonId=xxx - 获取预习清单和疑问
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const lessonId = searchParams.get('lessonId');

    if (!lessonId) {
      return NextResponse.json({ error: 'Lesson ID is required' }, { status: 400 });
    }

    const [previewLists, questions] = await Promise.all([
      lessonManager.getPreviewListsByLesson(lessonId),
      lessonManager.getPreviewQuestionsByLesson(lessonId),
    ]);

    return NextResponse.json({ previewLists, questions });
  } catch (error) {
    console.error('Error fetching preview data:', error);
    return NextResponse.json({ error: 'Failed to fetch preview data' }, { status: 500 });
  }
}

// POST /api/preview - 创建预习清单项或疑问
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const { type, ...rest } = data;

    if (type === 'list') {
      const item = await lessonManager.createPreviewList(rest);
      return NextResponse.json(item, { status: 201 });
    } else if (type === 'question') {
      const question = await lessonManager.createPreviewQuestion(rest);
      return NextResponse.json(question, { status: 201 });
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  } catch (error) {
    console.error('Error creating preview data:', error);
    return NextResponse.json({ error: 'Failed to create preview data' }, { status: 500 });
  }
}
