'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Mic,
  Volume2,
  VolumeX,
  X,
  Loader2,
  Sparkles,
  Square,
  Phone,
  PhoneOff,
  ArrowDown,
} from 'lucide-react';

type SupportedLanguage = 'en' | 'hi' | 'te';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface LanguageConfig {
  code: SupportedLanguage;
  name: string;
  flag: string;
}

const languages: LanguageConfig[] = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'hi', name: 'हिंदी', flag: '🇮🇳' },
  { code: 'te', name: 'తెలుగు', flag: '🇮🇳' },
];

const greetings: Record<SupportedLanguage, string> = {
  en: "Hello! I'm your financial mentor. Tap the mic and speak - I'll respond when you pause.",
  hi: 'नमस्ते! मैं आपका वित्तीय सलाहकार हूं। माइक पर टैप करें और बोलें।',
  te: 'నమస్కారం! నేను మీ ఆర్థిక మార్గదర్శకుడిని. మైక్ నొక్కండి.',
};

// Language codes for Web Speech API
const SPEECH_LANG_MAP: Record<SupportedLanguage, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  te: 'te-IN',
};

const TTS_LANG_MAP: Record<SupportedLanguage, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  te: 'te-IN',
};

export function VoiceAgentWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);
  const [showScrollToLatest, setShowScrollToLatest] = useState(false);

  // Refs
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const shouldRestartRecognitionRef = useRef(false);
  const lastRecognitionErrorRef = useRef<string | null>(null);
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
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
    setSessionId(`session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`);
  }, []);

  useEffect(() => {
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
  }, [messages, isProcessing, isOpen, getViewport, isNearBottom, scrollToBottom]);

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

  // Add initial greeting when opened
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const greetingMessage: Message = {
        id: `greeting_${Date.now()}`,
        role: 'assistant',
        content: greetings[language],
        timestamp: new Date().toISOString(),
      };
      setMessages([greetingMessage]);
    }
  }, [isOpen, language]);

  const generateId = useCallback(() => {
    return Math.random().toString(36).substring(2, 9);
  }, []);

  // Process a recognised transcript – get AI response + optional TTS
  const processTranscription = useCallback(async (transcript: string) => {
    if (isProcessing || !transcript.trim()) return;
    setIsProcessing(true);
    setError(null);

    const userMessage: Message = {
      id: Math.random().toString(36).substring(2, 9),
      role: 'user',
      content: transcript,
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMessage]);

    try {
      const res = await fetch('/api/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'respond', text: transcript, sessionId, language }),
      });
      const data = await res.json();

      if (data.success && data.response) {
        const assistantMessage: Message = {
          id: Math.random().toString(36).substring(2, 9),
          role: 'assistant',
          content: data.response,
          timestamp: new Date().toISOString(),
        };
        setMessages(prev => [...prev, assistantMessage]);

        if (audioEnabled) {
          await speakText(data.response);
        }
      } else if (data.error) {
        setError(data.error);
      }
    } catch (err) {
      console.error('Processing error:', err);
      setError('Connection error. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  // speakText is stable (defined below with no deps that change); sessionId and language are primitives
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isProcessing, sessionId, language, audioEnabled]);

  const speakWithBrowserTTS = useCallback(async (text: string) => {
    if (!('speechSynthesis' in window)) {
      return false;
    }

    return new Promise<boolean>((resolve) => {
      try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = TTS_LANG_MAP[language];
        utterance.rate = 0.98;
        utterance.pitch = 1;

        utterance.onend = () => {
          setIsSpeaking(false);
          resolve(true);
        };

        utterance.onerror = () => {
          setIsSpeaking(false);
          resolve(false);
        };

        setIsSpeaking(true);
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
        resolve(false);
      }
    });
  }, [language]);

  const speakText = async (text: string) => {
    if (!audioEnabled) return;
    
    try {
      setIsSpeaking(true);
      
      const response = await fetch('/api/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'synthesize',
          text,
          language,
          speed: 1.0,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const serverError = String(errorData.error || 'Speech synthesis failed');

        // z-ai SDK requires a local config file in some environments.
        if (serverError.includes('.z-ai-config') || serverError.toLowerCase().includes('configuration file not found')) {
          const fallbackWorked = await speakWithBrowserTTS(text);
          if (!fallbackWorked) {
            setError('Voice synthesis needs server config and browser TTS is unavailable. Text responses still work.');
          }
          return;
        }

        throw new Error(serverError);
      }

      const audioBlob = await response.blob();
      if (audioBlob.size < 100) {
        const fallbackWorked = await speakWithBrowserTTS(text);
        if (!fallbackWorked) {
          throw new Error('Audio response too small');
        }
        return;
      }
      
      const audioUrl = URL.createObjectURL(audioBlob);
      
      if (audioRef.current) {
        audioRef.current.src = audioUrl;
        await audioRef.current.play();
      }
    } catch (err) {
      console.warn('TTS error (using graceful fallback when possible):', err);
      const fallbackWorked = await speakWithBrowserTTS(text);
      if (fallbackWorked) {
        return;
      }
      setIsSpeaking(false);
      setError('Voice synthesis unavailable. Please try again.');
    }
  };

  const startContinuousListening = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    setError(null);
    setIsListening(true);
    setIsUserSpeaking(false);
    shouldRestartRecognitionRef.current = true;
    lastRecognitionErrorRef.current = null;

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = SPEECH_LANG_MAP[language];
    // Single utterance mode is more stable across browsers than continuous mode.
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onspeechstart = () => setIsUserSpeaking(true);
    recognition.onspeechend = () => setIsUserSpeaking(false);

    recognition.onresult = (event: any) => {
      const lastResult = event.results[event.results.length - 1];
      if (lastResult.isFinal) {
        const transcript = lastResult[0].transcript.trim();
        if (transcript.length > 1) {
          processTranscription(transcript);
        }
      }
    };

    recognition.onerror = (event: any) => {
      const errorCode = event?.error as string;
      lastRecognitionErrorRef.current = errorCode;

      // Benign events during natural stop/restart cycles.
      if (errorCode === 'no-speech' || errorCode === 'aborted') return;

      if (errorCode === 'network') {
        const hint = navigator.onLine
          ? 'Browser speech service is temporarily unavailable. Try again in a few seconds.'
          : 'No internet connection. Connect to internet and try again.';
        setError(hint);
        return;
      }

      if (errorCode === 'not-allowed' || errorCode === 'service-not-allowed') {
        shouldRestartRecognitionRef.current = false;
        setIsListening(false);
        setError('Microphone permission is blocked. Allow microphone access and try again.');
        return;
      }

      if (errorCode === 'audio-capture') {
        shouldRestartRecognitionRef.current = false;
        setIsListening(false);
        setError('No microphone detected. Connect a microphone and retry.');
        return;
      }

      if (errorCode === 'language-not-supported') {
        shouldRestartRecognitionRef.current = false;
        setIsListening(false);
        setError('Selected language is not supported by this browser speech engine. Try English.');
        return;
      }

      setError(`Voice recognition issue (${errorCode || 'unknown'}). Please retry.`);
    };

    recognition.onend = () => {
      // Auto-restart unless the user explicitly stopped.
      if (recognitionRef.current === recognition && shouldRestartRecognitionRef.current) {
        const backoffMs = lastRecognitionErrorRef.current === 'network' ? 1500 : 300;
        if (restartTimerRef.current) {
          clearTimeout(restartTimerRef.current);
        }
        restartTimerRef.current = setTimeout(() => {
          try {
            recognition.start();
          } catch (_) {
            // Ignore repeated start races.
          }
        }, backoffMs);
      }
    };

    try {
      recognition.start();
    } catch (err) {
      console.warn('Failed to start recognition:', err);
      shouldRestartRecognitionRef.current = false;
      setError('Failed to start voice recognition. Please try again.');
      setIsListening(false);
    }
  };

  const stopListening = useCallback(() => {
    setIsListening(false);
    setIsUserSpeaking(false);
    shouldRestartRecognitionRef.current = false;

    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }

    if (recognitionRef.current) {
      // Nullify first so onend doesn't restart
      const r = recognitionRef.current;
      recognitionRef.current = null;
      try { r.stop(); } catch (_) { /* ignore */ }
    }
  }, []);



  const handleLanguageChange = (newLanguage: SupportedLanguage) => {
    setLanguage(newLanguage);
    const greetingMessage: Message = {
      id: `greeting_${Date.now()}`,
      role: 'assistant',
      content: greetings[newLanguage],
      timestamp: new Date().toISOString(),
    };
    setMessages([greetingMessage]);
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsSpeaking(false);
  };

  const handleClose = () => {
    stopListening();
    stopSpeaking();
    setIsOpen(false);
    setMessages([]);
    setError(null);
  };

  // Restart recognition after speaking so the session stays alive
  useEffect(() => {
    if (!isSpeaking && isListening && !isProcessing && recognitionRef.current) {
      const r = recognitionRef.current;
      try { r.start(); } catch (_) { /* already running */ }
    }
  }, [isSpeaking, isListening, isProcessing]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  if (!mounted) {
    return (
      <div className="fixed bottom-24 right-6 z-50">
        <div className="w-14 h-14 rounded-full bg-slate-200 animate-pulse" />
      </div>
    );
  }

  return (
    <>
      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        onEnded={() => setIsSpeaking(false)}
        onError={() => setIsSpeaking(false)}
      />

      {/* Floating Button - positioned above chat widget */}
      <motion.div
        className="fixed bottom-24 right-6 z-50"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.5 }}
      >
        <Button
          onClick={() => setIsOpen(!isOpen)}
          className={`w-14 h-14 rounded-full shadow-lg transition-all ${
            isOpen
              ? 'bg-slate-600 hover:bg-slate-700'
              : 'bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700'
          }`}
        >
          {isOpen ? (
            <X className="w-6 h-6 text-white" />
          ) : (
            <Mic className="w-6 h-6 text-white" />
          )}
        </Button>
        {!isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute -top-2 -right-2"
          >
            <Badge className="bg-pink-500 text-white text-xs px-2">
              Voice
            </Badge>
          </motion.div>
        )}
      </motion.div>

      {/* Voice Agent Panel - Full overlay on mobile, sidebar on desktop */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Mobile backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 sm:hidden"
              onClick={handleClose}
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="fixed z-50 
                inset-x-3 bottom-3 top-20
                sm:inset-auto sm:right-6 sm:top-24 sm:bottom-auto
                sm:w-[380px]
              "
            >
              <Card className="bg-white border-slate-200 shadow-2xl overflow-hidden h-full sm:h-[min(76vh,700px)] flex flex-col">
                {/* Header */}
                <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-600 text-white p-3 sm:p-4 shrink-0">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                      <Phone className="w-4 h-4 sm:w-5 sm:h-5" />
                      Voice Mentor
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setAudioEnabled(!audioEnabled)}
                        className="text-white hover:bg-white/20 h-8 w-8 p-0"
                      >
                        {audioEnabled ? (
                          <Volume2 className="w-4 h-4" />
                        ) : (
                          <VolumeX className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleClose}
                        className="text-white hover:bg-white/20 h-8 w-8 p-0 sm:hidden"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {/* Language Selector */}
                  <div className="flex gap-1.5 sm:gap-2 mt-2">
                    {languages.map((lang) => (
                      <Button
                        key={lang.code}
                        variant={language === lang.code ? 'secondary' : 'ghost'}
                        size="sm"
                        onClick={() => handleLanguageChange(lang.code)}
                        className={`text-xs sm:text-sm h-8 px-2 sm:px-3 ${
                          language === lang.code
                            ? 'bg-white text-purple-600'
                            : 'text-white hover:bg-white/20'
                        }`}
                      >
                        <span className="mr-1">{lang.flag}</span>
                        <span className="hidden sm:inline">{lang.name}</span>
                      </Button>
                    ))}
                  </div>
                </CardHeader>

                {/* Messages */}
                <CardContent className="p-0 flex-1 overflow-hidden flex flex-col">
                  <div className="relative flex-1 overflow-hidden">
                  <ScrollArea className="h-full p-3 sm:p-4" ref={scrollRef}>
                    <div className="space-y-3">
                      {messages.map((msg) => (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-xl p-2.5 sm:p-3 ${
                              msg.role === 'user'
                                ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white'
                                : 'bg-slate-100 text-slate-800'
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              {msg.role === 'assistant' && (
                                <Sparkles className="w-4 h-4 mt-0.5 text-purple-500 shrink-0" />
                              )}
                              <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                      
                      {isProcessing && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="flex justify-start"
                        >
                          <div className="bg-slate-100 rounded-xl p-3">
                            <div className="flex items-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin text-purple-500" />
                              <span className="text-sm text-slate-600">
                                {language === 'hi' ? 'सोच रहा हूं...' : 
                                 language === 'te' ? 'ఆలోచిస్తోంది...' :
                                 'Thinking...'}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </ScrollArea>

                  {showScrollToLatest && (
                    <Button
                      size="icon"
                      onClick={scrollToBottom}
                      className="absolute right-3 bottom-4 h-9 w-9 rounded-full shadow-lg bg-purple-600 hover:bg-purple-700 z-20"
                      aria-label="Scroll to latest message"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </Button>
                  )}
                  </div>

                  {/* Error Display */}
                  {error && (
                    <div className="px-3 sm:px-4 py-2 bg-red-50 border-t border-red-100 shrink-0">
                      <p className="text-xs sm:text-sm text-red-600">{error}</p>
                    </div>
                  )}

                  {/* Voice Controls */}
                  <div className="p-3 sm:p-4 border-t border-slate-200 bg-slate-50 shrink-0">
                    <div className="flex flex-col items-center gap-2 sm:gap-3">
                      {/* Status Indicator */}
                      <div className="text-center h-6 flex items-center justify-center">
                        {isSpeaking ? (
                          <div className="flex items-center gap-2 text-purple-600">
                            <div className="flex gap-1">
                              <span className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
                              <span className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" style={{ animationDelay: '75ms' }} />
                              <span className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
                            </div>
                            <span className="text-xs sm:text-sm font-medium">
                              {language === 'hi' ? 'बोल रहा हूं...' : 
                               language === 'te' ? 'మాట్లాడుతోంది...' :
                               'Speaking...'}
                            </span>
                          </div>
                        ) : isListening ? (
                          <div className="flex items-center gap-2">
                            <div className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full ${isUserSpeaking ? 'bg-green-500 animate-pulse' : 'bg-blue-500 animate-pulse'}`} />
                            <span className="text-xs sm:text-sm font-medium text-slate-600">
                              {isUserSpeaking 
                                ? (language === 'hi' ? 'सुन रहा हूं...' : 
                                   language === 'te' ? 'వింటోంది...' :
                                   'Listening...')
                                : (language === 'hi' ? 'बोलें...' : 
                                   language === 'te' ? 'మాట్లాడండి...' :
                                   'Speak now...')
                              }
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs sm:text-sm text-slate-500">
                            {language === 'hi' ? 'शुरू करने के लिए बटन दबाएं' : 
                             language === 'te' ? 'ప్రారంభించడానికి బటన్ నొక్కండి' :
                             'Tap to start'}
                          </span>
                        )}
                      </div>

                      {/* Main Control Button */}
                      <div className="flex items-center gap-3">
                        {isSpeaking ? (
                          <Button
                            onClick={stopSpeaking}
                            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-red-500 hover:bg-red-600 shadow-lg"
                          >
                            <Square className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                          </Button>
                        ) : isListening ? (
                          <Button
                            onClick={stopListening}
                            disabled={isProcessing}
                            className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full shadow-lg transition-all ${
                              isUserSpeaking
                                ? 'bg-green-500 hover:bg-green-600'
                                : 'bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700'
                            }`}
                          >
                            {isProcessing ? (
                              <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin text-white" />
                            ) : (
                              <PhoneOff className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                            )}
                          </Button>
                        ) : (
                          <Button
                            onClick={startContinuousListening}
                            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 shadow-lg"
                          >
                            <Phone className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                          </Button>
                        )}
                      </div>

                      {/* Instructions */}
                      {isListening && !isSpeaking && (
                        <p className="text-xs text-slate-500 text-center max-w-xs">
                          {language === 'hi' 
                            ? 'प्राकृतिक रूप से बोलें। जब आप रुकेंगे, मैं जवाब दूंगा।'
                            : language === 'te'
                            ? 'సహజంగా మాట్లాడండి. మీరు ఆగినప్పుడు, నేను స్పందిస్తాను.'
                            : 'Speak naturally. I\'ll respond when you pause.'
                          }
                        </p>
                      )}

                      {/* Quick tips */}
                      {!isListening && !isSpeaking && (
                        <div className="w-full overflow-x-auto">
                          <div className="flex w-max min-w-full justify-center gap-1 px-1">
                          {language === 'en' && (
                            <>
                              <Badge variant="outline" className="text-xs cursor-pointer hover:bg-purple-50">
                                "How to save?"
                              </Badge>
                              <Badge variant="outline" className="text-xs cursor-pointer hover:bg-purple-50">
                                "Investment tips"
                              </Badge>
                            </>
                          )}
                          {language === 'hi' && (
                            <>
                              <Badge variant="outline" className="text-xs cursor-pointer hover:bg-purple-50">
                                "पैसे कैसे बचाएं?"
                              </Badge>
                              <Badge variant="outline" className="text-xs cursor-pointer hover:bg-purple-50">
                                "निवेश"
                              </Badge>
                            </>
                          )}
                          {language === 'te' && (
                            <>
                              <Badge variant="outline" className="text-xs cursor-pointer hover:bg-purple-50">
                                "డబ్బు ఆదా"
                              </Badge>
                              <Badge variant="outline" className="text-xs cursor-pointer hover:bg-purple-50">
                                "పెట్టుబడి"
                              </Badge>
                            </>
                          )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
