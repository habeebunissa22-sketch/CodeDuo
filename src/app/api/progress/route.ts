/**
 * Progress API - Track user learning progress
 */

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    // Get total sessions
    const totalSessions = await db.coachingSession.count();
    
    // Get recent activity
    const recentActivity = await db.progress.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
    });

    // Mock quiz scores for demo
    const quizScores = [85, 92, 78, 95, 88];

    // Count completed modules
    const completedModules = await db.progress.groupBy({
      by: ['module'],
      _count: { id: true },
    });

    return NextResponse.json({
      totalSessions,
      modulesCompleted: completedModules.length,
      quizScores,
      recentActivity: recentActivity.map(a => ({
        id: a.id,
        module: a.module,
        action: a.action,
        details: a.details,
        createdAt: a.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error('Progress API error:', error);
    return NextResponse.json({
      totalSessions: 0,
      modulesCompleted: 0,
      quizScores: [],
      recentActivity: [],
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { module, action, details, userId } = body;

    const progress = await db.progress.create({
      data: {
        userId: userId || null,
        module,
        action,
        details,
      },
    });

    return NextResponse.json({
      success: true,
      id: progress.id,
    });
  } catch (error) {
    console.error('Progress POST error:', error);
    return NextResponse.json(
      { error: 'Failed to log progress' },
      { status: 500 }
    );
  }
}
