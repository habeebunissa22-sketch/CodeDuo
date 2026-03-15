/**
 * Base Agent Class
 */

import { callOpenRouter, ChatMessage } from '@/services/openrouter';
import type { AgentResult } from './types';

export abstract class BaseAgent {
  abstract name: string;
  abstract description: string;
  abstract systemPrompt: string;
  abstract availableTools: string[];

  async execute(userQuery: string, context?: string): Promise<AgentResult> {
    const messages: ChatMessage[] = [
      { role: 'system', content: this.systemPrompt },
    ];

    if (context) {
      messages.push({ role: 'user', content: `Context: ${context}\n\nQuery: ${userQuery}` });
    } else {
      messages.push({ role: 'user', content: userQuery });
    }

    try {
      // Simple approach - just call the model without tools for reliability
      const result = await callOpenRouter(messages);
      
      let response = result.content || this.getFallbackResponse(userQuery);
      
      // Clean up any malformed tool call attempts in the response
      if (response.includes('TOOLCALL>') || response.includes('tool_call')) {
        // Remove tool call artifacts and use fallback
        response = this.getFallbackResponse(userQuery);
      }

      return {
        agent: this.name,
        response,
      };
    } catch (error) {
      console.error('Agent execution error:', error);
      return {
        agent: this.name,
        response: this.getFallbackResponse(userQuery),
      };
    }
  }

  protected getFallbackResponse(query: string): string {
    return `I apologize, but I'm currently unable to process your request about "${query}". Please try again later or rephrase your question.`;
  }
}
