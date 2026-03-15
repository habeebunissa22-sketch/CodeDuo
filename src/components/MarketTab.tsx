'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import {
  TrendingUp,
  TrendingDown,
  Search,
  Sparkles,
  Calculator,
  LineChart,
  RefreshCw,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  IndianRupee,
  ShieldAlert,
  Clock3,
  CheckCircle2,
  BarChart3,
  Lightbulb,
} from 'lucide-react';

interface StockQuote {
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

interface MarketIndex {
  name: string;
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}

const popularStocks = [
  { symbol: 'RELIANCE.NS', name: 'Reliance' },
  { symbol: 'TCS.NS', name: 'TCS' },
  { symbol: 'INFY.NS', name: 'Infosys' },
  { symbol: 'HDFCBANK.NS', name: 'HDFC Bank' },
  { symbol: 'ICICIBANK.NS', name: 'ICICI Bank' },
  { symbol: 'WIPRO.NS', name: 'Wipro' },
];

function formatInlineAnalysis(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|₹\s?[\d,]+(?:\.\d+)?|\b\d+(?:\.\d+)?%)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx} className="font-semibold text-slate-900">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="rounded bg-slate-100 border border-slate-200 px-1.5 py-0.5 text-xs text-emerald-700 font-mono">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (/^₹\s?[\d,]+(?:\.\d+)?$/.test(part)) {
      return <span key={idx} className="font-semibold text-emerald-700">{part}</span>;
    }
    if (/^\d+(?:\.\d+)?%$/.test(part)) {
      return <span key={idx} className="font-semibold text-blue-700">{part}</span>;
    }
    return part;
  });
}

function FormattedMarketAnalysis({ content }: { content: string }) {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let paragraph = '';
  let listItems: string[] = [];
  let key = 0;

  const flushParagraph = () => {
    if (!paragraph.trim()) return;
    elements.push(
      <p key={key++} className="text-[15px] text-slate-700 leading-7">
        {formatInlineAnalysis(paragraph.trim())}
      </p>
    );
    paragraph = '';
  };

  const flushList = () => {
    if (!listItems.length) return;
    elements.push(
      <ul key={key++} className="space-y-2.5">
        {listItems.map((item, idx) => (
          <li key={idx} className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-white p-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-1" />
            <span className="text-[14px] text-slate-700 leading-6">{formatInlineAnalysis(item)}</span>
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((line) => {
    const normalized = line.trimStart();

    if (normalized.startsWith('### ')) {
      flushParagraph();
      flushList();
      elements.push(
        <h3 key={key++} className="flex items-center gap-2 text-lg font-semibold text-slate-800 mt-1">
          <BarChart3 className="w-4 h-4 text-emerald-600" />
          {normalized.slice(4)}
        </h3>
      );
    } else if (normalized.startsWith('## ')) {
      flushParagraph();
      flushList();
      elements.push(
        <h2 key={key++} className="flex items-center gap-2 text-xl font-bold text-slate-900 mt-2 border-b border-emerald-100 pb-2">
          <Lightbulb className="w-4 h-4 text-amber-500" />
          {normalized.slice(3)}
        </h2>
      );
    } else if (normalized.startsWith('# ')) {
      flushParagraph();
      flushList();
      elements.push(
        <h1 key={key++} className="text-2xl font-bold text-slate-900 mt-1">{normalized.slice(2)}</h1>
      );
    } else if (/^(\*|\-|\d+\.)\s/.test(normalized)) {
      flushParagraph();
      listItems.push(normalized.replace(/^(\*|\-|\d+\.)\s/, ''));
    } else if (normalized.startsWith('>')) {
      flushParagraph();
      flushList();
      elements.push(
        <div key={key++} className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 leading-6">
          <div className="flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-1" />
            <span>{formatInlineAnalysis(normalized.replace(/^>\s?/, ''))}</span>
          </div>
        </div>
      );
    } else if (!normalized.trim()) {
      flushParagraph();
      flushList();
    } else {
      paragraph += (paragraph ? ' ' : '') + normalized;
    }
  });

  flushParagraph();
  flushList();

  return <div className="space-y-4">{elements}</div>;
}

export function MarketTab() {
  const [loading, setLoading] = useState(false);
  const [quote, setQuote] = useState<StockQuote | null>(null);
  const [indices, setIndices] = useState<MarketIndex[]>([]);
  const [aiResponse, setAiResponse] = useState<string>('');
  const [symbol, setSymbol] = useState('');
  const [activeTab, setActiveTab] = useState('quote');
  
  // Calculator state
  const [calcAmount, setCalcAmount] = useState(5000);
  const [calcYears, setCalcYears] = useState(5);
  const [calcRate, setCalcRate] = useState(12);
  const [calcMode, setCalcMode] = useState<'sip' | 'lumpsum'>('sip');
  const [calcResult, setCalcResult] = useState<{
    futureValue: number;
    totalInvestment: number;
    returns: number;
    breakdown: Array<{ year: number; invested: number; value: number }>;
  } | null>(null);

  // Fetch market indices on mount
  useEffect(() => {
    fetchIndices();
  }, []);

  const fetchIndices = async () => {
    try {
      const res = await fetch('/api/market?action=indices');
      const data = await res.json();
      setIndices(data.indices || []);
    } catch (error) {
      console.error('Failed to fetch indices:', error);
    }
  };

  const fetchQuote = async (sym?: string) => {
    const searchSymbol = sym || symbol;
    if (!searchSymbol) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/market?action=quote&symbol=${encodeURIComponent(searchSymbol)}`);
      const data = await res.json();
      setQuote(data);
      setAiResponse('');
    } catch (error) {
      console.error('Failed to fetch quote:', error);
    } finally {
      setLoading(false);
    }
  };

  const analyzeStock = async () => {
    if (!quote) return;

    setLoading(true);
    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `Analyze ${quote.symbol} (${quote.name}) stock for a student investor. Current price is ₹${quote.price}, change ${quote.changePercent}%, P/E ratio ${quote.peRatio || 'N/A'}. Is this a good stock for long-term investment?`,
        }),
      });
      const data = await res.json();
      setAiResponse(data.finalResponse || data.agentResults?.[0]?.response || '');
    } catch (error) {
      console.error('Failed to analyze:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateInvestment = useCallback(() => {
    let futureValue: number;
    let totalInvestment: number;

    if (calcMode === 'sip') {
      const monthlyRate = calcRate / 100 / 12;
      const months = calcYears * 12;
      futureValue = calcAmount * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
      totalInvestment = calcAmount * months;
    } else {
      futureValue = calcAmount * Math.pow(1 + calcRate / 100, calcYears);
      totalInvestment = calcAmount;
    }

    const breakdown = [];
    for (let y = 1; y <= calcYears; y++) {
      let value: number;
      let invested: number;
      if (calcMode === 'sip') {
        const monthlyRate = calcRate / 100 / 12;
        const months = y * 12;
        value = calcAmount * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
        invested = calcAmount * months;
      } else {
        value = calcAmount * Math.pow(1 + calcRate / 100, y);
        invested = calcAmount;
      }
      breakdown.push({ year: y, invested: Math.round(invested), value: Math.round(value) });
    }

    setCalcResult({
      futureValue: Math.round(futureValue),
      totalInvestment: Math.round(totalInvestment),
      returns: Math.round(futureValue - totalInvestment),
      breakdown,
    });
  }, [calcAmount, calcYears, calcRate, calcMode]);

  useEffect(() => {
    calculateInvestment();
  }, [calculateInvestment]);

  const formatCurrency = (value: number) => {
    if (value >= 10000000) {
      return `₹${(value / 10000000).toFixed(2)} Cr`;
    } else if (value >= 100000) {
      return `₹${(value / 100000).toFixed(2)} L`;
    }
    return `₹${value.toLocaleString()}`;
  };

  return (
    <div className="space-y-6">
      {/* Market Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {indices.slice(0, 3).map((index) => (
          <Card key={index.symbol} className="bg-white border-slate-200">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{index.name}</p>
                  <p className="text-2xl font-bold text-slate-800">
                    {index.price.toLocaleString()}
                  </p>
                </div>
                <div className={`flex items-center gap-1 ${index.changePercent >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {index.changePercent >= 0 ? (
                    <ArrowUpRight className="w-5 h-5" />
                  ) : (
                    <ArrowDownRight className="w-5 h-5" />
                  )}
                  <span className="font-medium">
                    {index.changePercent >= 0 ? '+' : ''}{index.changePercent.toFixed(2)}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="quote">
            <LineChart className="w-4 h-4 mr-2" />
            Stock Quote
          </TabsTrigger>
          <TabsTrigger value="calculator">
            <Calculator className="w-4 h-4 mr-2" />
            Investment Calculator
          </TabsTrigger>
        </TabsList>

        <TabsContent value="quote" className="space-y-4 mt-4">
          {/* Search Section */}
          <Card className="bg-white border-slate-200">
            <CardContent className="pt-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    value={symbol}
                    onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                    placeholder="Enter symbol (e.g., RELIANCE.NS)"
                    className="pl-10"
                    onKeyDown={(e) => e.key === 'Enter' && fetchQuote()}
                  />
                </div>
                <Button onClick={() => fetchQuote()} disabled={loading}>
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                </Button>
              </div>

              {/* Quick Access */}
              <div className="flex flex-wrap gap-2 mt-3">
                {popularStocks.map((stock) => (
                  <Badge
                    key={stock.symbol}
                    variant="outline"
                    className="cursor-pointer hover:bg-emerald-50 hover:border-emerald-300"
                    onClick={() => {
                      setSymbol(stock.symbol);
                      fetchQuote(stock.symbol);
                    }}
                  >
                    {stock.name}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quote Display */}
          <AnimatePresence>
            {quote && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card className="bg-gradient-to-br from-slate-900 to-slate-800 text-white">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-slate-400">{quote.symbol}</p>
                        <h3 className="text-2xl font-bold mt-1">{quote.name}</h3>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={analyzeStock}
                        disabled={loading}
                        className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                      >
                        <Sparkles className="w-4 h-4 mr-2" />
                        AI Analyze
                      </Button>
                    </div>

                    <div className="mt-4">
                      <p className="text-4xl font-bold">
                        ₹{quote.price.toLocaleString()}
                      </p>
                      <div className={`flex items-center gap-2 mt-2 ${quote.changePercent >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {quote.changePercent >= 0 ? (
                          <TrendingUp className="w-5 h-5" />
                        ) : (
                          <TrendingDown className="w-5 h-5" />
                        )}
                        <span className="text-lg font-medium">
                          {quote.change >= 0 ? '+' : ''}{quote.change.toFixed(2)} ({quote.changePercent >= 0 ? '+' : ''}{quote.changePercent.toFixed(2)}%)
                        </span>
                      </div>
                    </div>

                    <Separator className="my-4 bg-slate-700" />

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-slate-400 text-sm">Day Range</p>
                        <p className="font-medium">
                          ₹{quote.dayLow?.toFixed(0)} - ₹{quote.dayHigh?.toFixed(0)}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-sm">52W Range</p>
                        <p className="font-medium">
                          ₹{quote.fiftyTwoWeekLow?.toFixed(0)} - ₹{quote.fiftyTwoWeekHigh?.toFixed(0)}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-sm">Market Cap</p>
                        <p className="font-medium">{formatCurrency(quote.marketCap || 0)}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-sm">P/E Ratio</p>
                        <p className="font-medium">{quote.peRatio?.toFixed(2) || 'N/A'}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* AI Analysis */}
          <AnimatePresence>
            {aiResponse && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card className="border-emerald-200 overflow-hidden shadow-sm">
                  <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 pb-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle className="flex items-center gap-2 text-white">
                        <Sparkles className="w-5 h-5" />
                        AI Stock Analysis
                      </CardTitle>
                      <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/20">
                        <Clock3 className="w-3 h-3 mr-1" />
                        Live AI Insight
                      </Badge>
                    </div>
                    {quote && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/20">
                          {quote.symbol}
                        </Badge>
                        <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/20">
                          <IndianRupee className="w-3 h-3 mr-1" />
                          {quote.price.toLocaleString()}
                        </Badge>
                        <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/20">
                          {quote.changePercent >= 0 ? '+' : ''}{quote.changePercent.toFixed(2)}%
                        </Badge>
                      </div>
                    )}
                  </CardHeader>
                  <CardContent className="bg-gradient-to-b from-white to-emerald-50/50 pt-5">
                    <div className="rounded-2xl border border-emerald-100 bg-white p-4 sm:p-5">
                      <FormattedMarketAnalysis content={aiResponse} />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </TabsContent>

        <TabsContent value="calculator" className="space-y-4 mt-4">
          <Card className="bg-white border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-teal-500" />
                Investment Calculator
              </CardTitle>
              <CardDescription>
                Calculate potential returns on your investments
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Mode Toggle */}
              <div className="flex gap-2">
                <Button
                  variant={calcMode === 'sip' ? 'default' : 'outline'}
                  onClick={() => setCalcMode('sip')}
                  className={calcMode === 'sip' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                >
                  SIP (Monthly)
                </Button>
                <Button
                  variant={calcMode === 'lumpsum' ? 'default' : 'outline'}
                  onClick={() => setCalcMode('lumpsum')}
                  className={calcMode === 'lumpsum' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                >
                  Lumpsum
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>
                    {calcMode === 'sip' ? 'Monthly Investment' : 'Investment Amount'} (₹)
                  </Label>
                  <Input
                    type="number"
                    value={calcAmount}
                    onChange={(e) => setCalcAmount(parseInt(e.target.value) || 0)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Duration (Years)</Label>
                  <Input
                    type="number"
                    value={calcYears}
                    onChange={(e) => setCalcYears(parseInt(e.target.value) || 1)}
                    min={1}
                    max={30}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Expected Return (% p.a.)</Label>
                  <Input
                    type="number"
                    value={calcRate}
                    onChange={(e) => setCalcRate(parseInt(e.target.value) || 0)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {calcResult && (
            <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
              <CardContent className="pt-6">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-emerald-100 text-sm">Invested</p>
                    <p className="text-2xl font-bold">{formatCurrency(calcResult.totalInvestment)}</p>
                  </div>
                  <div>
                    <p className="text-emerald-100 text-sm">Returns</p>
                    <p className="text-2xl font-bold">{formatCurrency(calcResult.returns)}</p>
                  </div>
                  <div>
                    <p className="text-emerald-100 text-sm">Future Value</p>
                    <p className="text-2xl font-bold">{formatCurrency(calcResult.futureValue)}</p>
                  </div>
                </div>

                <Separator className="my-4 bg-white/20" />

                <div className="space-y-2">
                  <p className="text-sm text-emerald-100">Year-by-Year Growth</p>
                  <div className="grid grid-cols-5 gap-2">
                    {calcResult.breakdown.map((item) => (
                      <div key={item.year} className="bg-white/10 rounded p-2 text-center">
                        <p className="text-xs text-emerald-100">Year {item.year}</p>
                        <p className="font-bold">{formatCurrency(item.value)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
