/**
 * Agent API - Main AI agent endpoint
 */

import { NextRequest, NextResponse } from 'next/server';
import { orchestrate, getAvailableAgents } from '@/agents/orchestrator';

export async function GET() {
  const agents = getAvailableAgents();
  return NextResponse.json({
    status: 'healthy',
    agents: agents,
    timestamp: new Date().toISOString(),
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query } = body;

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    const result = await orchestrate(query);
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Agent API error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process query',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
