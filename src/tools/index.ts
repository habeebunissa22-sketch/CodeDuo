/**
 * Agent Tools - Functions that agents can call
 */

import { getStockQuote, getStockHistory, getMarketIndices } from '@/services/yahoo-finance';
import { searchSchemes as searchSchemesData } from '@/data/schemes';

// Tool definitions for OpenRouter function calling
export const toolDefinitions = [
  {
    type: 'function' as const,
    function: {
      name: 'get_stock_quote',
      description: 'Get real-time stock quote for a given symbol (e.g., RELIANCE.NS, TCS.NS)',
      parameters: {
        type: 'object',
        properties: {
          symbol: {
            type: 'string',
            description: 'Stock symbol (e.g., RELIANCE.NS, TCS.NS, INFY.NS)',
          },
        },
        required: ['symbol'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_stock_history',
      description: 'Get historical stock data for charting',
      parameters: {
        type: 'object',
        properties: {
          symbol: {
            type: 'string',
            description: 'Stock symbol',
          },
          period: {
            type: 'string',
            description: 'Time period (1mo, 3mo, 6mo, 1y)',
            enum: ['1mo', '3mo', '6mo', '1y'],
          },
        },
        required: ['symbol'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'calculate_investment',
      description: 'Calculate future value of investment (SIP or lumpsum)',
      parameters: {
        type: 'object',
        properties: {
          amount: {
            type: 'number',
            description: 'Investment amount per month (SIP) or total (lumpsum)',
          },
          years: {
            type: 'number',
            description: 'Investment duration in years',
          },
          rate: {
            type: 'number',
            description: 'Expected annual return rate (default 12)',
          },
          mode: {
            type: 'string',
            description: 'Investment mode',
            enum: ['sip', 'lumpsum'],
          },
        },
        required: ['amount', 'years', 'mode'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'search_schemes',
      description: 'Search government schemes for students in Hyderabad/Telangana',
      parameters: {
        type: 'object',
        properties: {
          category: {
            type: 'string',
            description: 'Scheme category',
            enum: ['education', 'business', 'health', 'housing', 'employment', 'finance'],
          },
          query: {
            type: 'string',
            description: 'Search query',
          },
        },
        required: [],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_market_indices',
      description: 'Get current Indian market indices (NIFTY 50, SENSEX, etc.)',
      parameters: {
        type: 'object',
        properties: {},
        required: [],
      },
    },
  },
];

// Tool executors
export async function executeToolCall(name: string, args: Record<string, unknown>): Promise<string> {
  switch (name) {
    case 'get_stock_quote': {
      const symbol = args.symbol as string;
      try {
        const data = await getStockQuote(symbol);
        return JSON.stringify(data);
      } catch (error) {
        return JSON.stringify({ error: `Failed to fetch quote for ${symbol}: ${error instanceof Error ? error.message : 'Unknown error'}` });
      }
    }

    case 'get_stock_history': {
      const symbol = args.symbol as string;
      const period = (args.period as string) || '1mo';
      try {
        const data = await getStockHistory(symbol, period);
        return JSON.stringify(data);
      } catch (error) {
        return JSON.stringify({ error: `Failed to fetch history for ${symbol}: ${error instanceof Error ? error.message : 'Unknown error'}` });
      }
    }

    case 'get_market_indices': {
      try {
        const data = await getMarketIndices();
        return JSON.stringify(data);
      } catch (error) {
        return JSON.stringify({ error: `Failed to fetch market indices: ${error instanceof Error ? error.message : 'Unknown error'}` });
      }
    }

    case 'calculate_investment': {
      const amount = args.amount as number;
      const years = args.years as number;
      const rate = (args.rate as number) || 12;
      const mode = args.mode as 'sip' | 'lumpsum';

      let futureValue: number;
      let totalInvestment: number;

      if (mode === 'sip') {
        // SIP calculation: FV = P × ((1 + r)^n - 1) / r × (1 + r)
        const monthlyRate = rate / 100 / 12;
        const months = years * 12;
        futureValue = amount * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
        totalInvestment = amount * months;
      } else {
        // Lumpsum calculation: FV = P × (1 + r)^n
        futureValue = amount * Math.pow(1 + rate / 100, years);
        totalInvestment = amount;
      }

      const returns = futureValue - totalInvestment;

      const breakdown = [];
      for (let y = 1; y <= years; y++) {
        let value: number;
        let invested: number;
        if (mode === 'sip') {
          const monthlyRate = rate / 100 / 12;
          const months = y * 12;
          value = amount * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
          invested = amount * months;
        } else {
          value = amount * Math.pow(1 + rate / 100, y);
          invested = amount;
        }
        breakdown.push({ year: y, invested: Math.round(invested), value: Math.round(value) });
      }

      return JSON.stringify({
        mode,
        futureValue: Math.round(futureValue),
        totalInvestment: Math.round(totalInvestment),
        returns: Math.round(returns),
        returnPercentage: Math.round((returns / totalInvestment) * 100),
        breakdown,
      });
    }

    case 'search_schemes': {
      const schemes = searchSchemesData(args.category as string, args.query as string);
      return JSON.stringify(schemes.slice(0, 5));
    }

    default:
      return JSON.stringify({ error: `Unknown tool: ${name}` });
  }
}
