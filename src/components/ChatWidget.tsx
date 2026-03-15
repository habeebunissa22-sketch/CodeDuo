'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  MessageCircle,
  X,
  Send,
  Loader2,
  Sparkles,
  TrendingUp,
  FileText,
  Calendar,
  Lightbulb,
  Target,
  DollarSign,
  GraduationCap,
  Rocket,
  ArrowDown,
} from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  agent?: string;
  timestamp: string;
}

const agentIcons: Record<string, React.ReactNode> = {
  WealthCoach: <Sparkles className="w-3 h-3" />,
  MarketAnalyst: <TrendingUp className="w-3 h-3" />,
  SchemeDiscovery: <FileText className="w-3 h-3" />,
  EventFinder: <Calendar className="w-3 h-3" />,
};

const agentColors: Record<string, string> = {
  WealthCoach: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  MarketAnalyst: 'bg-blue-100 text-blue-700 border-blue-200',
  SchemeDiscovery: 'bg-purple-100 text-purple-700 border-purple-200',
  EventFinder: 'bg-orange-100 text-orange-700 border-orange-200',
};

const quickSuggestions = [
  "How should I invest ₹5000/month?",
  "What's the price of RELIANCE stock?",
  "Scholarships for engineering students?",
  "Hackathons in Hyderabad?",
];

// Beautiful markdown formatter for chat messages
function formatMessage(content: string): React.ReactNode {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let paragraph = '';
  let listItems: Array<{ text: string; numbered: boolean; number?: string }> = [];
  let key = 0;

  const flushParagraph = () => {
    if (!paragraph.trim()) return;
    elements.push(
      <p key={key++} className="text-sm mb-2 leading-6 text-slate-700 break-words">
        {formatInline(paragraph.trim())}
      </p>
    );
    paragraph = '';
  };

  const flushList = () => {
    if (!listItems.length) return;
    elements.push(
      <ul key={key++} className="space-y-2 my-2">
        {listItems.map((item, i) => (
          <li key={i} className="flex items-start gap-2 rounded-lg border border-slate-100 bg-white/70 p-2.5">
            {item.numbered ? (
              <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5">
                {item.number}
              </span>
            ) : (
              <span className="text-emerald-500 shrink-0 mt-0.5">●</span>
            )}
            <span className="text-sm leading-6 text-slate-700 break-words">{formatInline(item.text)}</span>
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
        <h4 key={key++} className="font-semibold text-sm mt-3 mb-2 text-slate-800 flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-amber-500" />
          {normalized.slice(4)}
        </h4>
      );
      return;
    }

    if (normalized.startsWith('## ')) {
      flushParagraph();
      flushList();
      elements.push(
        <h3 key={key++} className="font-bold text-base mt-3 mb-2 text-slate-800 flex items-center gap-2">
          <Target className="w-4 h-4 text-emerald-500" />
          {normalized.slice(3)}
        </h3>
      );
      return;
    }

    if (normalized.startsWith('# ')) {
      flushParagraph();
      flushList();
      elements.push(
        <h2 key={key++} className="font-bold text-lg mt-3 mb-2 text-slate-900 flex items-center gap-2">
          <Rocket className="w-5 h-5 text-purple-500" />
          {normalized.slice(2)}
        </h2>
      );
      return;
    }

    const numberedMatch = normalized.match(/^(\d+)\.\s(.*)$/);
    if (numberedMatch) {
      flushParagraph();
      listItems.push({ text: numberedMatch[2], numbered: true, number: numberedMatch[1] });
      return;
    }

    const bulletMatch = normalized.match(/^[-*]\s(.*)$/);
    if (bulletMatch) {
      flushParagraph();
      listItems.push({ text: bulletMatch[1], numbered: false });
      return;
    }

    if (!normalized) {
      flushParagraph();
      flushList();
      return;
    }

    flushList();
    paragraph += (paragraph ? ' ' : '') + normalized;
  });

  flushParagraph();
  flushList();

  return elements;
}

function formatInline(text: string): React.ReactNode {
  // Process inline formatting
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|₹\s?[\d,]+(?:\.\d+)?|\b\d+\.?\d*%)/g);
  
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="italic text-slate-600">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="bg-slate-100 text-emerald-700 px-1.5 py-0.5 rounded text-xs font-mono">
          {part.slice(1, -1)}
        </code>
      );
    }
    
    // Highlight currency
    if (/^₹\s?[\d,]+(?:\.\d+)?$/.test(part)) {
      return (
        <span key={idx} className="font-semibold text-emerald-600">
          {part}
        </span>
      );
    }
    
    // Highlight percentages
    if (/^\d+\.?\d*%$/.test(part)) {
      return (
        <span key={idx} className="font-semibold text-blue-600">
          {part}
        </span>
      );
    }
    
    return part;
  });
}

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showScrollToLatest, setShowScrollToLatest] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const autoScrollEnabledRef = useRef(true);

  const getViewport = useCallback(() => {
    if (!scrollRef.current) return null;
    return scrollRef.current.querySelector('[data-slot="scroll-area-viewport"]') as HTMLDivElement | null;
  }, []);

  const isNearBottom = useCallback((viewport: HTMLDivElement, threshold = 96) => {
    const distanceFromBottom = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight;
    return distanceFromBottom <= threshold;
  }, []);

  const scrollToBottom = useCallback(() => {
    const viewport = getViewport();
    if (viewport) {
      viewport.scrollTop = viewport.scrollHeight;
      autoScrollEnabledRef.current = true;
      setShowScrollToLatest(false);
    }
  }, [getViewport]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Delay to ensure newly rendered message nodes are measured before scrolling.
    const timer = setTimeout(() => {
      const viewport = getViewport();
      if (!viewport) return;

      if (autoScrollEnabledRef.current || isNearBottom(viewport)) {
        scrollToBottom();
      } else {
        setShowScrollToLatest(true);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [messages, loading, isOpen, getViewport, isNearBottom, scrollToBottom]);

  useEffect(() => {
    if (!isOpen) {
      setShowScrollToLatest(false);
      autoScrollEnabledRef.current = true;
      return;
    }

    const viewport = getViewport();
    if (!viewport) return;

    const onScroll = () => {
      const nearBottom = isNearBottom(viewport);
      autoScrollEnabledRef.current = nearBottom;
      setShowScrollToLatest(!nearBottom && messages.length > 0);
    };

    viewport.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => viewport.removeEventListener('scroll', onScroll);
  }, [isOpen, messages.length, getViewport, isNearBottom]);

  const generateId = useCallback(() => {
    return Math.random().toString(36).substring(2, 9);
  }, []);

  const sendMessage = async (messageText?: string) => {
    const text = messageText || input.trim();
    if (!text || loading) return;

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: text }),
      });

      const data = await res.json();

      const assistantMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: data.finalResponse || 'Sorry, I could not process your request.',
        agent: data.classification?.primaryAgent || 'WealthCoach',
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: 'Sorry, something went wrong. Please try again.',
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  // Don't render until mounted to prevent hydration mismatch
  if (!mounted) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <div className="w-14 h-14 rounded-full bg-slate-200 animate-pulse" />
      </div>
    );
  }

  return (
    <>
      {/* Floating Button */}
      <motion.div
        className="fixed bottom-6 right-6 z-50"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.5 }}
      >
        <Button
          onClick={() => setIsOpen(!isOpen)}
          className={`w-14 h-14 rounded-full shadow-lg ${
            isOpen
              ? 'bg-slate-600 hover:bg-slate-700'
              : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700'
          }`}
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <MessageCircle className="w-6 h-6" />
          )}
        </Button>
      </motion.div>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed z-40
              left-4 right-4 bottom-20 
              sm:left-auto sm:right-6 sm:bottom-24
              sm:w-[390px] sm:max-w-[390px]"
          >
            <Card className="bg-white border-slate-200 shadow-2xl overflow-hidden h-[min(80vh,660px)] sm:h-[min(74vh,700px)] flex flex-col rounded-2xl">
              {/* Header */}
              <CardHeader className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-4 pb-3 rounded-none">
                <CardTitle className="flex items-center gap-2 text-4 font-semibold">
                  <Sparkles className="w-5 h-5" />
                  AI Finance Agent
                </CardTitle>
                <div className="flex gap-2 mt-3 flex-wrap">
                  {Object.entries(agentIcons).map(([name, icon]) => (
                    <Badge
                      key={name}
                      variant="secondary"
                      className="bg-white/18 text-white border-white/35 text-xs px-2.5 py-1 rounded-lg"
                    >
                      {icon}
                      <span className="ml-1">{name}</span>
                    </Badge>
                  ))}
                </div>
              </CardHeader>

              {/* Messages */}
              <CardContent className="p-0 flex-1 overflow-hidden relative bg-slate-100/60">
                <ScrollArea className="h-full p-4" ref={scrollRef}>
                  {messages.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                      <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-gradient-to-r from-emerald-100 to-teal-100 flex items-center justify-center">
                        <GraduationCap className="w-9 h-9 text-emerald-500" />
                      </div>
                      <p className="font-semibold text-slate-700 text-[36px]">Ask me anything about finance!</p>
                      <p className="text-[15px] mt-1 text-slate-500">Stocks, schemes, budgeting, events...</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {messages.map((msg) => (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[92%] sm:max-w-[84%] rounded-2xl p-3 ${
                              msg.role === 'user'
                                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-br-md'
                                : 'bg-slate-50 text-slate-800 border border-slate-200 rounded-bl-md shadow-sm'
                            }`}
                          >
                            {msg.agent && (
                              <Badge
                                variant="outline"
                                className={`mb-2 text-xs ${agentColors[msg.agent] || ''}`}
                              >
                                {agentIcons[msg.agent]}
                                <span className="ml-1">{agentLabels[msg.agent] || msg.agent}</span>
                              </Badge>
                            )}
                            <div className={msg.role === 'assistant' ? 'prose prose-sm max-w-none' : ''}>
                              {msg.role === 'assistant' 
                                ? formatMessage(msg.content)
                                : <p className="whitespace-pre-wrap break-words text-sm">{msg.content}</p>
                              }
                            </div>
                          </div>
                        </motion.div>
                      ))}
                      {loading && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="flex justify-start"
                        >
                          <div className="bg-slate-50 rounded-2xl rounded-bl-md p-4 border border-slate-100">
                            <div className="flex items-center gap-2">
                              <div className="flex gap-1">
                                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                              </div>
                              <span className="text-xs text-slate-500">Thinking...</span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  )}
                </ScrollArea>

                {showScrollToLatest && (
                  <Button
                    size="icon"
                    onClick={scrollToBottom}
                    className="absolute right-3 bottom-20 h-9 w-9 rounded-full shadow-lg bg-emerald-600 hover:bg-emerald-700 z-20"
                    aria-label="Scroll to latest message"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </Button>
                )}

                {/* Quick Suggestions */}
                {messages.length === 0 && (
                  <div className="p-3 border-t border-slate-200 bg-slate-100/70 shrink-0">
                    <p className="text-sm text-slate-600 mb-2 flex items-center gap-1.5">
                      <Lightbulb className="w-3 h-3" /> Quick suggestions:
                    </p>
                    <div className="overflow-x-auto">
                      <div className="flex flex-col gap-2 min-w-max pr-1">
                      {quickSuggestions.map((suggestion) => (
                        <Badge
                          key={suggestion}
                          variant="outline"
                          className="cursor-pointer hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 text-[15px] transition-colors bg-white border-slate-300 px-3 py-1.5 rounded-full w-fit"
                          onClick={() => sendMessage(suggestion)}
                        >
                          {suggestion}
                        </Badge>
                      ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Input */}
                <div className="p-3 border-t border-slate-200 bg-slate-50 shrink-0">
                  <div className="flex gap-2">
                    <Input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask about stocks, schemes, budgeting..."
                      className="flex-1 rounded-full border-slate-300 bg-white focus:border-emerald-300 focus:ring-emerald-200 h-11"
                      onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                      disabled={loading}
                    />
                    <Button
                      onClick={() => sendMessage()}
                      disabled={loading || !input.trim()}
                      className="rounded-full w-11 h-11 p-0 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow"
                    >
                      {loading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
