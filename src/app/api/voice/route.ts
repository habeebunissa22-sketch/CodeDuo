import { NextRequest, NextResponse } from 'next/server';
import { voiceAgentService, SupportedLanguage } from '@/services/voice-agent';

// Store conversation history in memory (simple approach)
const conversationStore = new Map<string, Array<{ role: 'user' | 'assistant'; content: string }>>();

/**
 * POST /api/voice
 * Handles voice interactions: transcription, AI response, and synthesis
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, sessionId, language = 'en' } = body as {
      action: 'transcribe' | 'respond' | 'synthesize' | 'conversation';
      sessionId?: string;
      language?: SupportedLanguage;
    };

    switch (action) {
      case 'transcribe': {
        const { audioBase64 } = body;
        if (!audioBase64) {
          return NextResponse.json(
            { success: false, error: 'Audio data required' },
            { status: 400 }
          );
        }

        const result = await voiceAgentService.transcribe(audioBase64);
        return NextResponse.json(result);
      }

      case 'respond': {
        const { text } = body;
        if (!text || typeof text !== 'string') {
          return NextResponse.json(
            { success: false, error: 'Text required' },
            { status: 400 }
          );
        }

        // Get conversation history
        const history = sessionId ? (conversationStore.get(sessionId) || []) : [];
        
        // Get AI response
        const response = await voiceAgentService.getAIResponse(text, language, history);

        // Update conversation history
        if (sessionId) {
          const updatedHistory = [
            ...history,
            { role: 'user' as const, content: text },
            { role: 'assistant' as const, content: response },
          ].slice(-10); // Keep last 10 messages
          conversationStore.set(sessionId, updatedHistory);
        }

        return NextResponse.json({
          success: true,
          response,
          sessionId,
        });
      }

      case 'synthesize': {
        const { text, speed = 1.0 } = body;
        if (!text || typeof text !== 'string') {
          return NextResponse.json(
            { success: false, error: 'Text required' },
            { status: 400 }
          );
        }

        const result = await voiceAgentService.synthesize(text, language, speed);
        
        if (!result.success) {
          return NextResponse.json(
            { success: false, error: result.error },
            { status: 500 }
          );
        }

        // Return audio as response
        return new NextResponse(result.audioBuffer, {
          status: 200,
          headers: {
            'Content-Type': 'audio/wav',
            'Content-Length': result.audioBuffer.length.toString(),
            'Cache-Control': 'no-cache',
          },
        });
      }

      case 'conversation': {
        // Full conversation flow: transcribe -> respond -> synthesize
        const { audioBase64, speed = 1.0 } = body;
        
        if (!audioBase64) {
          return NextResponse.json(
            { success: false, error: 'Audio data required' },
            { status: 400 }
          );
        }

        // Step 1: Transcribe
        const transcription = await voiceAgentService.transcribe(audioBase64);
        if (!transcription.success) {
          return NextResponse.json({
            success: false,
            error: 'Transcription failed',
            transcriptionError: transcription.error,
          });
        }

        // Step 2: Get AI response
        const history = sessionId ? (conversationStore.get(sessionId) || []) : [];
        const aiResponse = await voiceAgentService.getAIResponse(
          transcription.text,
          language,
          history
        );

        // Update conversation history
        if (sessionId) {
          const updatedHistory = [
            ...history,
            { role: 'user' as const, content: transcription.text },
            { role: 'assistant' as const, content: aiResponse },
          ].slice(-10);
          conversationStore.set(sessionId, updatedHistory);
        }

        // Step 3: Synthesize response
        const synthesis = await voiceAgentService.synthesize(aiResponse, language, speed);
        
        if (!synthesis.success) {
          // Return text response even if synthesis fails
          return NextResponse.json({
            success: true,
            transcription: transcription.text,
            response: aiResponse,
            synthesisError: synthesis.error,
            sessionId,
          });
        }

        // Return audio
        return new NextResponse(synthesis.audioBuffer, {
          status: 200,
          headers: {
            'Content-Type': 'audio/wav',
            'Content-Length': synthesis.audioBuffer.length.toString(),
            'Cache-Control': 'no-cache',
            'X-Transcription': encodeURIComponent(transcription.text),
            'X-Response': encodeURIComponent(aiResponse),
            'X-Session-Id': sessionId || '',
          },
        });
      }

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Voice API Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/voice
 * Returns available languages and configurations
 */
export async function GET() {
  const { languageConfigs } = await import('@/services/voice-agent');
  
  return NextResponse.json({
    success: true,
    languages: Object.entries(languageConfigs).map(([code, config]) => ({
      code,
      name: config.name,
      voice: config.voice,
    })),
  });
}
