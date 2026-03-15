/**
 * Market API - Stock quotes and historical data using yahoo-finance2
 */

import { NextRequest, NextResponse } from 'next/server';
import { getStockQuote, getStockHistory, getMarketIndices, searchStocks } from '@/services/yahoo-finance';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  const symbol = searchParams.get('symbol');
  const period = searchParams.get('period') || '1mo';

  try {
    switch (action) {
      case 'quote':
        if (!symbol) {
          return NextResponse.json({ error: 'Symbol is required' }, { status: 400 });
        }
        const quote = await getStockQuote(symbol);
        return NextResponse.json(quote);

      case 'history':
        if (!symbol) {
          return NextResponse.json({ error: 'Symbol is required' }, { status: 400 });
        }
        const history = await getStockHistory(symbol, period);
        return NextResponse.json(history);

      case 'indices':
        const indices = await getMarketIndices();
        return NextResponse.json(indices);

      case 'search':
        if (!symbol) {
          return NextResponse.json({ error: 'Query is required' }, { status: 400 });
        }
        const search = await searchStocks(symbol);
        return NextResponse.json(search);

      default:
        // Default to indices
        const defaultIndices = await getMarketIndices();
        return NextResponse.json(defaultIndices);
    }
  } catch (error) {
    console.error('Market API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch market data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
