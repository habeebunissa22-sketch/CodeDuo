/**
 * Voice Agent Service
 * Provides TTS (Text-to-Speech) and ASR (Speech-to-Text) capabilities
 * Supports English, Hindi, and Telugu languages
 */

import ZAI from 'z-ai-web-dev-sdk';
import { callOpenRouter, type ChatMessage } from '@/services/openrouter';

export type SupportedLanguage = 'en' | 'hi' | 'te';

export interface VoiceConfig {
  language: SupportedLanguage;
  voice: string;
  speed: number;
}

export interface TranscriptionResult {
  text: string;
  success: boolean;
  error?: string;
}

export interface SynthesisResult {
  audioBuffer: Buffer;
  success: boolean;
  error?: string;
}

// Language-specific configurations
export const languageConfigs: Record<SupportedLanguage, { name: string; code: string; voice: string }> = {
  en: { name: 'English', code: 'en-IN', voice: 'jam' },
  hi: { name: 'हिंदी', code: 'hi-IN', voice: 'tongtong' },
  te: { name: 'తెలుగు', code: 'te-IN', voice: 'xiaochen' },
};

// System prompts for different languages - SHORT for voice
export const voiceAgentPrompts: Record<SupportedLanguage, string> = {
  en: `You are a trusted financial advisor for students in Hyderabad. Keep responses SHORT (under 60 words) for voice output. Be practical, specific, and encouraging. Always give one clear actionable step with numbers when possible. Focus on budgeting, saving, emergency fund, safe beginner investing, and scam awareness.`,
  
  hi: `आप हैदराबाद के छात्रों के विश्वसनीय वित्तीय सलाहकार हैं। उत्तर 60 शब्दों से कम रखें। व्यावहारिक सलाह दें और अंत में एक स्पष्ट actionable step दें। बजट, बचत, आपातकालीन फंड, सुरक्षित शुरुआती निवेश और फ्रॉड से बचाव पर फोकस करें।`,
  
  te: `మీరు హైదరాబాద్ విద్యార్థులకు విశ్వసనీయ ఆర్థిక సలహాదారు. సమాధానాలు 60 పదాల లోపు ఉంచండి. ఉపయోగకరమైన, స్పష్టమైన సూచనలు ఇవ్వండి మరియు చివర్లో ఒక actionable next step చెప్పండి. బడ్జెట్, సేవింగ్స్, ఎమర్జెన్సీ ఫండ్, సేఫ్ బిగిన్నర్ ఇన్వెస్టింగ్, స్కామ్ జాగ్రత్తలపై ఫోకస్ చేయండి.`,
};

// OpenRouter configuration
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';

class VoiceAgentService {
  private zai: Awaited<ReturnType<typeof ZAI.create>> | null = null;
  private initializationPromise: Promise<void> | null = null;
  private lastTTSRequestTime = 0;
  private lastASRRequestTime = 0;

  async initialize() {
    if (this.zai) return this.zai;
    
    if (this.initializationPromise) {
      await this.initializationPromise;
      return this.zai!;
    }
    
    this.initializationPromise = (async () => {
      this.zai = await ZAI.create();
    })();
    
    await this.initializationPromise;
    return this.zai!;
  }

  /**
   * Rate limiting helper
   */
  private async waitForRateLimit(lastTime: number, minInterval: number) {
    const now = Date.now();
    const elapsed = now - lastTime;
    if (elapsed < minInterval) {
      await new Promise(resolve => setTimeout(resolve, minInterval - elapsed));
    }
  }

  /**
   * Convert speech to text (ASR) using z-ai-web-dev-sdk
   */
  async transcribe(audioBase64: string): Promise<TranscriptionResult> {
    try {
      await this.waitForRateLimit(this.lastASRRequestTime, 500);
      const zai = await this.initialize();
      this.lastASRRequestTime = Date.now();
      
      const response = await zai.audio.asr.create({
        file_base64: audioBase64,
      });

      return {
        text: response.text,
        success: true,
      };
    } catch (error) {
      console.error('ASR Error:', error);
      return {
        text: '',
        success: false,
        error: error instanceof Error ? error.message : 'Transcription failed',
      };
    }
  }

  /**
   * Convert text to speech (TTS) using z-ai-web-dev-sdk
   */
  async synthesize(
    text: string,
    language: SupportedLanguage = 'en',
    speed: number = 1.0
  ): Promise<SynthesisResult> {
    try {
      await this.waitForRateLimit(this.lastTTSRequestTime, 1000);
      const zai = await this.initialize();
      const config = languageConfigs[language];
      this.lastTTSRequestTime = Date.now();
      
      // Truncate text if too long (voice should be short)
      const truncatedText = text.length > 300 ? text.substring(0, 300) + '...' : text;
      
      const response = await zai.audio.tts.create({
        input: truncatedText,
        voice: config.voice,
        speed: speed,
        response_format: 'wav',
        stream: false,
      });

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(new Uint8Array(arrayBuffer));

      return {
        audioBuffer: buffer,
        success: true,
      };
    } catch (error) {
      console.error('TTS Error:', error);
      return {
        audioBuffer: Buffer.from([]),
        success: false,
        error: error instanceof Error ? error.message : 'Speech synthesis failed',
      };
    }
  }

  /**
   * Get AI response using OpenRouter API directly
   */
  async getAIResponse(
    userMessage: string,
    language: SupportedLanguage = 'en',
    conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = []
  ): Promise<string> {
    const apiKey = OPENROUTER_API_KEY.trim();
    if (!apiKey) {
      return this.getDefaultErrorResponse(language);
    }

    try {
      const systemPrompt = voiceAgentPrompts[language];
      
      const messages: ChatMessage[] = [
        { role: 'system', content: systemPrompt },
        ...conversationHistory.slice(-4).map((msg) => ({
          role: msg.role,
          content: msg.content,
        })),
        { role: 'user', content: userMessage },
      ];

      const result = await callOpenRouter(messages);
      const aiResponse = (result.content || '').trim();
      return aiResponse || this.getDefaultErrorResponse(language);
    } catch (error) {
      console.error('AI Response Error:', error);
      return this.getDefaultErrorResponse(language);
    }
  }

  private getDefaultErrorResponse(language: SupportedLanguage): string {
    switch (language) {
      case 'hi':
        return 'माफ़ करें, कृपया पुनः प्रयास करें।';
      case 'te':
        return 'నేను మీ ఆర్థిక సలహాదారిని. ఇప్పుడు సర్వీస్ బిజీగా ఉంది. ఈ రోజు కోసం ఒక సలహా: ఖర్చులను 3 వర్గాలలో (అవసరం, చదువు, ఇష్టాలు) నమోదు చేసి కనీసం 10% సేవ్ చేయడం మొదలుపెట్టండి.';
      default:
        return 'I am your financial advisor. Service is temporarily busy, so start with this today: track your spending in 3 buckets (Needs, Education, Wants) and auto-save at least 10% of your monthly income.';
    }
  }
}

// Export singleton instance
export const voiceAgentService = new VoiceAgentService();
