import { NextRequest, NextResponse } from 'next/server';
import { reviewManager } from '@/storage/database';

// GET /api/review?lessonId=xxx - 获取复习任务和错题
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const lessonId = searchParams.get('lessonId');

    if (!lessonId) {
      return NextResponse.json({ error: 'Lesson ID is required' }, { status: 400 });
    }

    const tasks = reviewManager.getReviewTasksByLesson(lessonId);
    const mistakes = reviewManager.getMistakesByLesson(lessonId);
    const reviewTasks = await tasks;
    const mistakeData = await mistakes;

    return NextResponse.json({ reviewTasks, mistakes: mistakeData });
  } catch (error) {
    console.error('Error fetching review data:', error);
    return NextResponse.json({ error: 'Failed to fetch review data' }, { status: 500 });
  }
}

// POST /api/review - 创建复习任务或错题
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const { type, ...rest } = data;

    if (type === 'task') {
      const task = await reviewManager.createReviewTask(rest);
      return NextResponse.json(task, { status: 201 });
    } else if (type === 'mistake') {
      console.log('Creating mistake with data:', rest);
      const mistake = await reviewManager.createMistake(rest);
      console.log('Created mistake:', mistake);
      return NextResponse.json(mistake, { status: 201 });
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  } catch (error) {
    console.error('Error creating review data:', error);
    if (error instanceof Error) {
      console.error('Error details:', error.message);
      console.error('Error stack:', error.stack);
    }
    return NextResponse.json({ error: 'Failed to create review data', details: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
}

// PUT /api/review - 更新复习任务或错题
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json();
    const { id, type, completed, reviewed } = data;

    if (!id || !type) {
      return NextResponse.json({ error: 'ID and type are required' }, { status: 400 });
    }

    let result = null;
    if (type === 'task' && completed !== undefined) {
      result = await reviewManager.updateReviewTaskCompleted(id, completed);
    } else if (type === 'mistake' && reviewed !== undefined) {
      result = await reviewManager.updateMistakeReviewed(id, reviewed);
    }

    if (!result) {
      return NextResponse.json({ error: 'Failed to update' }, { status: 404 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error updating review data:', error);
    return NextResponse.json({ error: 'Failed to update review data' }, { status: 500 });
  }
}

// DELETE /api/review?id=xxx - 删除复习任务或错题
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const type = searchParams.get('type');

    if (!id || !type) {
      return NextResponse.json({ error: 'ID and type are required' }, { status: 400 });
    }

    let success = false;
    if (type === 'task') {
      success = await reviewManager.deleteReviewTask(id);
    } else if (type === 'mistake') {
      success = await reviewManager.deleteMistake(id);
    }

    if (!success) {
      return NextResponse.json({ error: 'Failed to delete' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting review data:', error);
    return NextResponse.json({ error: 'Failed to delete review data' }, { status: 500 });
  }
}
