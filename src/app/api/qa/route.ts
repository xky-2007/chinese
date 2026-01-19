import { NextRequest, NextResponse } from 'next/server';
import { qaManager } from '@/storage/database';

// GET /api/qa?lessonId=xxx - 获取问答记录
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const lessonId = searchParams.get('lessonId');

    if (!lessonId) {
      return NextResponse.json({ error: 'Lesson ID is required' }, { status: 400 });
    }

    const qaRecords = await qaManager.getQARecordsByLesson(lessonId);
    return NextResponse.json(qaRecords);
  } catch (error) {
    console.error('Error fetching QA records:', error);
    return NextResponse.json({ error: 'Failed to fetch QA records' }, { status: 500 });
  }
}

// POST /api/qa - 创建问答记录
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const qa = await qaManager.createQARecord(data);
    return NextResponse.json(qa, { status: 201 });
  } catch (error) {
    console.error('Error creating QA record:', error);
    return NextResponse.json({ error: 'Failed to create QA record' }, { status: 500 });
  }
}

// PUT /api/qa - 添加回复
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json();
    const { id, answer } = data;

    if (!id || !answer) {
      return NextResponse.json({ error: 'ID and answer are required' }, { status: 400 });
    }

    const qa = await qaManager.addAnswer(id, answer);
    if (!qa) {
      return NextResponse.json({ error: 'QA record not found' }, { status: 404 });
    }

    return NextResponse.json(qa);
  } catch (error) {
    console.error('Error adding answer:', error);
    return NextResponse.json({ error: 'Failed to add answer' }, { status: 500 });
  }
}

// DELETE /api/qa?id=xxx - 删除问答记录
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const success = await qaManager.deleteQARecord(id);
    if (!success) {
      return NextResponse.json({ error: 'Failed to delete' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting QA record:', error);
    return NextResponse.json({ error: 'Failed to delete QA record' }, { status: 500 });
  }
}
