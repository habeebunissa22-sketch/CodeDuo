/**
 * Yahoo Finance Service using yahoo-finance2
 */

import YahooFinance from 'yahoo-finance2';

// Initialize yahooFinance with suppressNotices
const yf = new YahooFinance({ suppressNotices: ['yahooSurvey'] });

export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  dayHigh?: number;
  dayLow?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  marketCap?: number;
  peRatio?: number;
  volume?: number;
  currency: string;
}

export interface StockHistoryPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketIndex {
  name: string;
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}

/**
 * Get real-time stock quote
 */
export async function getStockQuote(symbol: string): Promise<StockQuote> {
  // Ensure .NS suffix for Indian stocks if not provided
  if (!symbol.endsWith('.NS') && !symbol.endsWith('.BO')) {
    symbol = `${symbol}.NS`;
  }

  try {
    const quote = await yf.quote(symbol);
    
    if (!quote) {
      throw new Error(`Symbol ${symbol} not found`);
    }

    const currentPrice = quote.regularMarketPrice || 0;
    const previousClose = quote.regularMarketPreviousClose || currentPrice;
    const change = currentPrice - previousClose;
    const changePercent = previousClose ? (change / previousClose) * 100 : 0;

    return {
      symbol,
      name: quote.longName || quote.shortName || symbol,
      price: Math.round(currentPrice * 100) / 100,
      change: Math.round(change * 100) / 100,
      changePercent: Math.round(changePercent * 100) / 100,
      dayHigh: quote.dayHigh || quote.regularMarketDayHigh,
      dayLow: quote.dayLow || quote.regularMarketDayLow,
      fiftyTwoWeekHigh: quote.fiftyTwoWeekHigh,
      fiftyTwoWeekLow: quote.fiftyTwoWeekLow,
      marketCap: quote.marketCap,
      peRatio: quote.trailingPE || quote.forwardPE,
      volume: quote.regularMarketVolume || quote.volume,
      currency: quote.currency || 'INR',
    };
  } catch (error) {
    console.error(`Error fetching quote for ${symbol}:`, error);
    throw error;
  }
}

/**
 * Get historical stock data
 */
export async function getStockHistory(symbol: string, period: string = '1mo'): Promise<{ symbol: string; data: StockHistoryPoint[] }> {
  if (!symbol.endsWith('.NS') && !symbol.endsWith('.BO')) {
    symbol = `${symbol}.NS`;
  }

  try {
    const result = await yf.historical(symbol, { period });
    
    const data = result.map((item) => ({
      date: item.date.toISOString().split('T')[0],
      open: Math.round(item.open * 100) / 100,
      high: Math.round(item.high * 100) / 100,
      low: Math.round(item.low * 100) / 100,
      close: Math.round(item.close * 100) / 100,
      volume: item.volume,
    }));

    return { symbol, data };
  } catch (error) {
    console.error(`Error fetching history for ${symbol}:`, error);
    throw error;
  }
}

/**
 * Get Indian market indices
 */
export async function getMarketIndices(): Promise<{ indices: MarketIndex[] }> {
  const indices = [
    { name: 'NIFTY 50', symbol: '^NSEI' },
    { name: 'SENSEX', symbol: '^BSESN' },
    { name: 'NIFTY BANK', symbol: '^NSEBANK' },
    { name: 'NIFTY IT', symbol: '^CNXIT' },
  ];

  const results: MarketIndex[] = [];

  for (const index of indices) {
    try {
      const quote = await yf.quote(index.symbol);
      
      const currentPrice = quote.regularMarketPrice || 0;
      const previousClose = quote.regularMarketPreviousClose || currentPrice;
      const change = currentPrice - previousClose;
      const changePercent = previousClose ? (change / previousClose) * 100 : 0;

      results.push({
        name: index.name,
        symbol: index.symbol,
        price: Math.round(currentPrice * 100) / 100,
        change: Math.round(change * 100) / 100,
        changePercent: Math.round(changePercent * 100) / 100,
      });
    } catch (error) {
      console.error(`Error fetching ${index.name}:`, error);
      results.push({
        name: index.name,
        symbol: index.symbol,
        price: 0,
        change: 0,
        changePercent: 0,
      });
    }
  }

  return { indices: results };
}

/**
 * Search for stocks
 */
export async function searchStocks(query: string): Promise<{ results: Array<{ name: string; symbol: string }> }> {
  const indianStocks: Record<string, string> = {
    'reliance': 'RELIANCE.NS',
    'tcs': 'TCS.NS',
    'infosys': 'INFY.NS',
    'hdfc': 'HDFCBANK.NS',
    'icici': 'ICICIBANK.NS',
    'sbi': 'SBIN.NS',
    'wipro': 'WIPRO.NS',
    'tata': 'TATASTEEL.NS',
    'bharti': 'BHARTIARTL.NS',
    'itc': 'ITC.NS',
    'kotak': 'KOTAKBANK.NS',
    'larsen': 'LT.NS',
    'maruti': 'MARUTI.NS',
    'axis': 'AXISBANK.NS',
    'bajaj': 'BAJFINANCE.NS',
    'asian': 'ASIANPAINT.NS',
    'hul': 'HINDUNILVR.NS',
    'sun': 'SUNPHARMA.NS',
    'ntpc': 'NTPC.NS',
    'powergrid': 'POWERGRID.NS',
  };

  const queryLower = query.toLowerCase();
  const results: Array<{ name: string; symbol: string }> = [];

  for (const [name, symbol] of Object.entries(indianStocks)) {
    if (queryLower in name || queryLower in symbol.toLowerCase()) {
      results.push({ name: name.toUpperCase(), symbol });
    }
  }

  return { results: results.slice(0, 10) };
}
