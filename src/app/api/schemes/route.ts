/**
 * Schemes API - Government schemes for students
 */

import { NextRequest, NextResponse } from 'next/server';
import { searchSchemes, getSchemeCategories } from '@/data/schemes';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') || undefined;
  const query = searchParams.get('query') || undefined;

  const schemes = searchSchemes(category, query);
  
  return NextResponse.json({
    schemes,
    categories: getSchemeCategories(),
    total: schemes.length,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { category, query } = body;

    const schemes = searchSchemes(category, query);
    
    return NextResponse.json({
      schemes,
      categories: getSchemeCategories(),
      total: schemes.length,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to search schemes' },
      { status: 500 }
    );
  }
}
