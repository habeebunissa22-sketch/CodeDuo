'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Sparkles, 
  TrendingUp, 
  Shield, 
  Target, 
  Lightbulb, 
  AlertTriangle,
  ChevronRight,
  Loader2,
  CheckCircle,
  DollarSign,
  PiggyBank,
  Wallet,
  BookOpen,
  AlertCircle,
  TrendingDown,
  Copy,
  Check,
  Clock3,
  BarChart3,
  Rocket,
  ShieldAlert,
  ListChecks,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const studyLevels = [
  'High School (11th-12th)',
  'Diploma',
  'Undergraduate (1st Year)',
  'Undergraduate (2nd Year)',
  'Undergraduate (3rd Year)',
  'Postgraduate',
  'PhD',
];

const quickGoals = [
  'How to start investing with ₹1000/month?',
  'Best way to build an emergency fund?',
  'How to manage student budget?',
  'Understanding UPI safety?',
];

// ── inline text formatter ──────────────────────────────────────────────────
function formatInlineText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|₹\s?[\d,]+(?:\.\d+)?(?:[Kk])?|\b\d+(?:\.\d+)?%)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**'))
      return <strong key={idx} className="font-semibold text-slate-900">{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`'))
      return <code key={idx} className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-emerald-700 text-xs font-mono">{part.slice(1, -1)}</code>;
    if (/^₹/.test(part))
      return <span key={idx} className="inline-flex items-center gap-0.5 font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md text-[13px]">{part}</span>;
    if (/^\d+(?:\.\d+)?%$/.test(part))
      return <span key={idx} className="font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded-md text-[13px]">{part}</span>;
    return part;
  });
}

// ── section config ─────────────────────────────────────────────────────────
type SectionId = 'snapshot' | 'action' | 'insights' | 'watchout' | 'nextstep' | 'other';
interface SectionConfig {
  id: SectionId;
  gradient: string;
  border: string;
  headerBg: string;
  headerText: string;
  icon: React.ReactNode;
  emptyBg: string;
}
const SECTION_MAP: Record<string, SectionConfig> = {
  '📊 Financial Snapshot': {
    id: 'snapshot',
    gradient: 'from-teal-50 to-cyan-50',
    border: 'border-teal-200',
    headerBg: 'bg-gradient-to-r from-teal-600 to-cyan-600',
    headerText: 'text-white',
    icon: <BarChart3 className="w-4 h-4" />,
    emptyBg: 'bg-teal-50',
  },
  '🎯 Your Action Plan': {
    id: 'action',
    gradient: 'from-emerald-50 to-green-50',
    border: 'border-emerald-200',
    headerBg: 'bg-gradient-to-r from-emerald-600 to-green-600',
    headerText: 'text-white',
    icon: <ListChecks className="w-4 h-4" />,
    emptyBg: 'bg-emerald-50',
  },
  '💡 Key Insights': {
    id: 'insights',
    gradient: 'from-amber-50 to-yellow-50',
    border: 'border-amber-200',
    headerBg: 'bg-gradient-to-r from-amber-500 to-yellow-500',
    headerText: 'text-white',
    icon: <Lightbulb className="w-4 h-4" />,
    emptyBg: 'bg-amber-50',
  },
  '⚠️ Watch Out For': {
    id: 'watchout',
    gradient: 'from-red-50 to-rose-50',
    border: 'border-red-200',
    headerBg: 'bg-gradient-to-r from-red-500 to-rose-500',
    headerText: 'text-white',
    icon: <ShieldAlert className="w-4 h-4" />,
    emptyBg: 'bg-red-50',
  },
  '🚀 Your Next Step Today': {
    id: 'nextstep',
    gradient: 'from-purple-50 to-violet-50',
    border: 'border-purple-200',
    headerBg: 'bg-gradient-to-r from-purple-600 to-violet-600',
    headerText: 'text-white',
    icon: <Rocket className="w-4 h-4" />,
    emptyBg: 'bg-purple-50',
  },
};

const FALLBACK_CFG: SectionConfig = {
  id: 'other',
  gradient: 'from-slate-50 to-slate-100',
  border: 'border-slate-200',
  headerBg: 'bg-slate-600',
  headerText: 'text-white',
  icon: <Sparkles className="w-4 h-4" />,
  emptyBg: 'bg-slate-50',
};

// ── individual section renderer ────────────────────────────────────────────
function ResponseSection({ title, lines, cfg }: { title: string; lines: string[]; cfg: SectionConfig }) {
  const [open, setOpen] = React.useState(true);

  const renderLines = () => {
    const elements: React.ReactNode[] = [];
    let listItems: Array<{ text: string; numbered: boolean; num: number }> = [];
    let listKey = 0;

    const flushList = () => {
      if (!listItems.length) return;
      const isNumbered = listItems[0].numbered;
      elements.push(
        <ul key={`list-${listKey++}`} className="space-y-2 mt-1">
          {listItems.map((item, i) => (
            <li key={i} className={`flex items-start gap-3 rounded-xl p-3 border ${
              cfg.id === 'action'
                ? 'bg-white border-emerald-100 hover:border-emerald-300'
                : cfg.id === 'watchout'
                ? 'bg-white border-red-100 hover:border-red-200'
                : cfg.id === 'insights'
                ? 'bg-white border-amber-100 hover:border-amber-200'
                : 'bg-white border-slate-100'
            } transition-colors`}>
              {isNumbered ? (
                <span className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                  cfg.id === 'action' ? 'bg-emerald-600 text-white' :
                  cfg.id === 'watchout' ? 'bg-red-500 text-white' :
                  'bg-slate-700 text-white'
                }`}>{item.num}</span>
              ) : (
                <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                  cfg.id === 'watchout' ? 'text-red-500' :
                  cfg.id === 'insights' ? 'text-amber-600' :
                  'text-emerald-500'
                }`}>
                  {cfg.id === 'watchout' ? <ShieldAlert className="w-4 h-4" /> :
                   cfg.id === 'insights' ? <Lightbulb className="w-4 h-4" /> :
                   <CheckCircle className="w-4 h-4" />}
                </span>
              )}
              <span className="text-[14px] leading-6 text-slate-700">{formatInlineText(item.text)}</span>
            </li>
          ))}
        </ul>
      );
      listItems = [];
    };

    lines.forEach((line) => {
      const normalized = line.trimStart();
      const numbered = /^\d+\.\s/.test(normalized);
      const bulleted = /^[-*]\s/.test(normalized);
      if (numbered || bulleted) {
        const numMatch = normalized.match(/^(\d+)\./);
        const text = normalized.replace(/^(\d+\.|-|\*)\s/, '');
        listItems.push({ text, numbered, num: numMatch ? parseInt(numMatch[1]) : listItems.length + 1 });
      } else if (normalized.trim() === '') {
        flushList();
      } else {
        flushList();
        // next-step section gets a special CTA card
        if (cfg.id === 'nextstep') {
          elements.push(
            <div key={`${line}-${listKey++}`} className="mt-2 p-4 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 text-white">
              <div className="flex items-start gap-3">
                <Rocket className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="text-[14px] leading-6 font-medium">{formatInlineText(normalized)}</p>
              </div>
            </div>
          );
        } else {
          elements.push(
            <p key={`${line}-${listKey++}`} className="text-[14px] text-slate-700 leading-7">{formatInlineText(normalized)}</p>
          );
        }
      }
    });
    flushList();
    return elements;
  };

  return (
    <div className={`rounded-2xl border ${cfg.border} overflow-hidden shadow-sm`}>
      <button
        onClick={() => setOpen(o => !o)}
        className={`w-full flex items-center justify-between px-4 py-3 ${cfg.headerBg} ${cfg.headerText}`}
      >
        <span className="flex items-center gap-2 text-sm font-semibold">
          {cfg.icon}
          {title}
        </span>
        {open ? <ChevronUp className="w-4 h-4 opacity-80" /> : <ChevronDown className="w-4 h-4 opacity-80" />}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className={`bg-gradient-to-b ${cfg.gradient} px-4 py-4 space-y-2`}
          >
            {renderLines()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── main formatted response ────────────────────────────────────────────────
function FormattedResponse({ content }: { content: string }) {
  const normalizedContent = content.replace(/\r\n/g, '\n');

  // Split into ## sections
  const rawSections = normalizedContent.split(/(?=^\s*##\s)/m).filter(s => s.trim());

  // If the AI didn't produce ## sections, fall back to simple rendering
  if (rawSections.length <= 1 && !normalizedContent.includes('## ')) {
    return (
      <div className="rounded-2xl border border-emerald-100 bg-gradient-to-b from-white to-emerald-50/40 p-5 space-y-3">
        {normalizedContent.split('\n').filter(l => l.trim()).map((line, i) => {
          const normalized = line.trimStart();
          if (/^(\*|\-|\d+\.)\s/.test(normalized)) {
            return (
              <div key={i} className="flex items-start gap-2 rounded-lg border border-emerald-100 bg-white p-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                <span className="text-[14px] text-slate-700 leading-6">{formatInlineText(normalized.replace(/^(\*|\-|\d+\.)\s/, ''))}</span>
              </div>
            );
          }
          return <p key={i} className="text-[14px] text-slate-700 leading-7">{formatInlineText(normalized)}</p>;
        })}
      </div>
    );
  }

  const sections = rawSections.map(block => {
    const firstNewline = block.indexOf('\n');
    const titleRaw = firstNewline === -1 ? block : block.slice(0, firstNewline);
    const title = titleRaw.replace(/^##\s*/, '').trim();
    const bodyLines = firstNewline === -1 ? [] : block.slice(firstNewline + 1).split('\n');
    const cfg = Object.entries(SECTION_MAP).find(([key]) => title.includes(key.replace(/^[^\s]+\s/, '').trim()) || title === key) ?.[1] ?? FALLBACK_CFG;
    return { title, bodyLines, cfg };
  });

  return (
    <div className="space-y-3">
      {sections.map((s, i) => (
        <ResponseSection key={i} title={s.title} lines={s.bodyLines} cfg={s.cfg} />
      ))}
    </div>
  );
}

export function CoachTab() {
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [profile, setProfile] = useState({
    age: 20,
    studyLevel: 'Undergraduate (2nd Year)',
    monthlyIncome: 5000,
    monthlyExpenses: 3000,
    riskAppetite: 'medium' as 'low' | 'medium' | 'high',
    goal: '',
  });

  // Validate profile and check for issues
  const validateProfile = (): { valid: boolean; warning?: string } => {
    const surplus = profile.monthlyIncome - profile.monthlyExpenses;
    
    if (surplus < 0) {
      return {
        valid: true, // Still allow submission but show warning
        warning: `⚠️ Your monthly expenses (₹${profile.monthlyExpenses.toLocaleString()}) exceed your income (₹${profile.monthlyIncome.toLocaleString()}). Consider addressing this deficit before focusing on investments.`
      };
    }
    
    // Check if goal is realistic given the surplus
    const goalLower = profile.goal.toLowerCase();
    const investMatch = goalLower.match(/invest.*?₹?\s*(\d+)/i) || goalLower.match(/₹\s*(\d+).*?invest/i);
    if (investMatch && surplus > 0) {
      const investAmount = parseInt(investMatch[1]);
      if (investAmount > surplus * 0.8) { // More than 80% of surplus
        return {
          valid: true,
          warning: `💡 Your goal mentions investing ₹${investAmount.toLocaleString()}, but you only have ₹${surplus.toLocaleString()} monthly surplus. Consider starting smaller (₹${Math.floor(surplus * 0.5).toLocaleString()}/month) to maintain emergency funds.`
        };
      }
    }
    
    return { valid: true };
  };

  const handleSubmit = async (goal?: string) => {
    const query = goal || profile.goal;
    if (!query) return;

    // Validate profile
    const validation = validateProfile();
    if (validation.warning) {
      setWarning(validation.warning);
    } else {
      setWarning(null);
    }

    setLoading(true);
    setError(null);
    setCopied(false);
    
    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          query: `I am a ${profile.age} year old ${profile.studyLevel} student in Hyderabad, Telangana. I have a monthly income of ₹${profile.monthlyIncome} and expenses of ₹${profile.monthlyExpenses}. My risk appetite is ${profile.riskAppetite}. ${query}` 
        }),
      });

      if (!res.ok) {
        throw new Error(`API error: ${res.status}`);
      }

      const data = await res.json();
      
      if (data.error) {
        setError(data.error);
        setResponse('');
      } else {
        setResponse(data.finalResponse || data.agentResults?.[0]?.response || 'Sorry, I could not process your request. Please try again.');
      }
    } catch (error) {
      console.error('Coach error:', error);
      setError('Unable to connect to the AI service. Please check your connection and try again.');
      setResponse('');
    } finally {
      setLoading(false);
    }
  };

  const surplus = profile.monthlyIncome - profile.monthlyExpenses;
  const wordCount = response.trim() ? response.trim().split(/\s+/).length : 0;
  const readTimeMinutes = Math.max(1, Math.ceil(wordCount / 180));

  const copyResponse = async () => {
    if (!response) return;
    try {
      await navigator.clipboard.writeText(response);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (copyError) {
      console.error('Copy failed:', copyError);
    }
  };

  return (
    <div className="space-y-6">
      {/* Profile Setup Card */}
      <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-emerald-700">
            <Target className="w-5 h-5" />
            Your Financial Profile
          </CardTitle>
          <CardDescription>
            Tell us about yourself to get personalized guidance
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Age</Label>
              <Input
                type="number"
                value={profile.age}
                onChange={(e) => setProfile({ ...profile, age: parseInt(e.target.value) || 18 })}
                className="bg-white"
                min={16}
                max={35}
              />
            </div>
            <div className="space-y-2">
              <Label>Study Level</Label>
              <Select
                value={profile.studyLevel}
                onValueChange={(v) => setProfile({ ...profile, studyLevel: v })}
              >
                <SelectTrigger className="bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {studyLevels.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-1">
                <Wallet className="w-3 h-3" />
                Monthly Income (₹)
              </Label>
              <Input
                type="number"
                value={profile.monthlyIncome}
                onChange={(e) => setProfile({ ...profile, monthlyIncome: parseInt(e.target.value) || 0 })}
                className="bg-white"
                min={0}
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-1">
                <PiggyBank className="w-3 h-3" />
                Monthly Expenses (₹)
              </Label>
              <Input
                type="number"
                value={profile.monthlyExpenses}
                onChange={(e) => setProfile({ ...profile, monthlyExpenses: parseInt(e.target.value) || 0 })}
                className="bg-white"
                min={0}
              />
            </div>
          </div>

          {/* Live Surplus Indicator */}
          <div className={`p-3 rounded-lg flex items-center gap-2 ${
            surplus >= 0 
              ? 'bg-emerald-100 border border-emerald-200' 
              : 'bg-red-100 border border-red-200'
          }`}>
            {surplus >= 0 ? (
              <>
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <span className="text-sm text-emerald-700">
                  Monthly Surplus: <strong>₹{surplus.toLocaleString()}</strong>
                </span>
              </>
            ) : (
              <>
                <TrendingDown className="w-4 h-4 text-red-600" />
                <span className="text-sm text-red-700">
                  Monthly Deficit: <strong>₹{Math.abs(surplus).toLocaleString()}</strong>
                </span>
              </>
            )}
          </div>

          <div className="space-y-2">
            <Label>Risk Appetite</Label>
            <div className="flex gap-2">
              {(['low', 'medium', 'high'] as const).map((risk) => (
                <Button
                  key={risk}
                  variant={profile.riskAppetite === risk ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setProfile({ ...profile, riskAppetite: risk })}
                  className={profile.riskAppetite === risk ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                >
                  {risk.charAt(0).toUpperCase() + risk.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-1">
              <Target className="w-3 h-3" />
              Your Financial Goal
            </Label>
            <Input
              value={profile.goal}
              onChange={(e) => setProfile({ ...profile, goal: e.target.value })}
              placeholder="e.g., How to start investing with ₹1000/month?"
              className="bg-white"
            />
          </div>

          {/* Warning Display */}
          {warning && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span className="text-sm text-amber-700">{warning}</span>
            </div>
          )}

          <Button
            onClick={() => handleSubmit()}
            disabled={loading || !profile.goal}
            className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Getting AI Guidance...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Get Personalized Guidance
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Quick Goals */}
      <div className="flex flex-wrap gap-2">
        {quickGoals.map((goal) => (
          <Badge
            key={goal}
            variant="outline"
            className="cursor-pointer hover:bg-emerald-50 hover:border-emerald-300 transition-colors py-1.5 px-3"
            onClick={() => {
              setProfile({ ...profile, goal });
              setWarning(null);
              handleSubmit(goal);
            }}
          >
            {goal}
          </Badge>
        ))}
      </div>

      {/* Error Display */}
      {error && (
        <Card className="bg-red-50 border-red-200">
          <CardContent className="pt-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
              <div>
                <p className="font-medium text-red-800">Something went wrong</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => handleSubmit()}
                >
                  Try Again
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Response */}
      <AnimatePresence>
        {response && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            {/* Summary Card */}
            <Card className="bg-white border-emerald-200 shadow-lg overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-lg pb-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5" />
                      Your Personalized Finance Plan
                    </CardTitle>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <Badge className="bg-white/20 border-white/30 text-white hover:bg-white/20">
                        <Shield className="w-3 h-3 mr-1" />
                        Student-friendly
                      </Badge>
                      <Badge className="bg-white/20 border-white/30 text-white hover:bg-white/20">
                        <Clock3 className="w-3 h-3 mr-1" />
                        {readTimeMinutes} min read
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={copyResponse}
                    className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                  >
                    {copied ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <FormattedResponse content={response} />
                <div className="mt-4 text-xs text-slate-500 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                  Generated for your profile with {wordCount} words of guidance.
                </div>
              </CardContent>
            </Card>

            {/* Quick Tips */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-amber-50 border-amber-200">
                <CardContent className="pt-4">
                  <div className="flex gap-3">
                    <Lightbulb className="w-5 h-5 text-amber-600 shrink-0" />
                    <div>
                      <p className="font-medium text-amber-800">Pro Tip</p>
                      <p className="text-sm text-amber-700 mt-1">Start with small investments. Even ₹500/month can grow significantly over time.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="pt-4">
                  <div className="flex gap-3">
                    <BookOpen className="w-5 h-5 text-blue-600 shrink-0" />
                    <div>
                      <p className="font-medium text-blue-800">Learn More</p>
                      <p className="text-sm text-blue-700 mt-1">Visit Zerodha Varsity for free financial education courses.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-emerald-50 border-emerald-200">
                <CardContent className="pt-4">
                  <div className="flex gap-3">
                    <DollarSign className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div>
                      <p className="font-medium text-emerald-800">Next Step</p>
                      <p className="text-sm text-emerald-700 mt-1">Open a zero-balance student account and start tracking expenses.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Disclaimer */}
            <div className="flex items-start gap-2 text-xs text-slate-500 p-3 bg-slate-50 rounded-lg">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>This is educational guidance only. Please consult a certified financial advisor for personalized investment advice. Past performance does not guarantee future returns.</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
