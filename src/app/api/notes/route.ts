import { NextRequest, NextResponse } from 'next/server';
import { noteManager } from '@/storage/database';

// GET /api/notes?lessonId=xxx - 获取笔记和标记
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const lessonId = searchParams.get('lessonId');

    if (!lessonId) {
      return NextResponse.json({ error: 'Lesson ID is required' }, { status: 400 });
    }

    const [notes, markedTexts] = await Promise.all([
      noteManager.getNotesByLesson(lessonId),
      noteManager.getMarkedTextsByLesson(lessonId),
    ]);

    return NextResponse.json({ notes, markedTexts });
  } catch (error) {
    console.error('Error fetching notes:', error);
    return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 });
  }
}

// POST /api/notes - 创建笔记或标记
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const { type, ...rest } = data;

    if (type === 'note') {
      const note = await noteManager.createNote(rest);
      return NextResponse.json(note, { status: 201 });
    } else if (type === 'marked') {
      const marked = await noteManager.createMarkedText(rest);
      return NextResponse.json(marked, { status: 201 });
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  } catch (error) {
    console.error('Error creating note data:', error);
    return NextResponse.json({ error: 'Failed to create note data' }, { status: 500 });
  }
}

// PUT /api/notes - 更新笔记
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json();
    const { id, content } = data;

    if (!id || content === undefined) {
      return NextResponse.json({ error: 'ID and content are required' }, { status: 400 });
    }

    const note = await noteManager.updateNote(id, content);
    if (!note) {
      return NextResponse.json({ error: 'Note not found' }, { status: 404 });
    }

    return NextResponse.json(note);
  } catch (error) {
    console.error('Error updating note:', error);
    return NextResponse.json({ error: 'Failed to update note' }, { status: 500 });
  }
}

// DELETE /api/notes?id=xxx - 删除笔记或标记
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const type = searchParams.get('type');

    if (!id || !type) {
      return NextResponse.json({ error: 'ID and type are required' }, { status: 400 });
    }

    let success = false;
    if (type === 'note') {
      success = await noteManager.deleteNote(id);
    } else if (type === 'marked') {
      success = await noteManager.deleteMarkedText(id);
    }

    if (!success) {
      return NextResponse.json({ error: 'Failed to delete' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting:', error);
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
