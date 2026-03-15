/**
 * OpenRouter Service - Handles AI model interactions
 */

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || 'openrouter/auto';
const OPENROUTER_BASE_URL = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  name?: string;
  tool_calls?: Array<{
    id: string;
    type: 'function';
    function: {
      name: string;
      arguments: string;
    };
  }>;
  tool_call_id?: string;
}

export interface ToolDefinition {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: {
      type: 'object';
      properties: Record<string, {
        type: string;
        description: string;
        enum?: string[];
      }>;
      required: string[];
    };
  };
}

export async function callOpenRouter(
  messages: ChatMessage[],
  tools?: ToolDefinition[],
  toolChoice?: 'auto' | 'none' | { type: 'function'; function: { name: string } }
): Promise<{
  content: string | null;
  tool_calls?: Array<{
    id: string;
    type: 'function';
    function: { name: string; arguments: string };
  }>;
  finish_reason: string;
}> {
  // Normalize API key
  let apiKey = OPENROUTER_API_KEY.trim();
  if (apiKey.startsWith('"') && apiKey.endsWith('"')) {
    apiKey = apiKey.slice(1, -1);
  }
  if (apiKey.startsWith('Bearer ')) {
    apiKey = apiKey.slice(7);
  }

  if (!apiKey) {
    throw new Error('OpenRouter API key is missing');
  }

  const modelCandidates = [
    OPENROUTER_MODEL,
    'openrouter/auto',
    'meta-llama/llama-3.1-8b-instruct:free',
    'mistralai/mistral-7b-instruct:free',
  ].filter((value, index, arr) => value && arr.indexOf(value) === index);

  const errors: string[] = [];

  for (const model of modelCandidates) {
    try {
      const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://hyperlocal-finance-studio.ai',
          'X-Title': 'FINPILOT',
        },
        body: JSON.stringify({
          model,
          messages,
          tools: tools || undefined,
          tool_choice: toolChoice || (tools ? 'auto' : undefined),
          max_tokens: 2000,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        const compactError = `${model}: ${response.status} ${errorText.slice(0, 220)}`;
        errors.push(compactError);
        console.warn(`OpenRouter API error for model ${model}: ${response.status}`);
        continue;
      }

      const data = await response.json();
      const choice = data.choices?.[0];

      if (!choice) {
        errors.push(`${model}: No choices in OpenRouter response`);
        continue;
      }

      return {
        content: choice.message?.content || null,
        tool_calls: choice.message?.tool_calls,
        finish_reason: choice.finish_reason,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      errors.push(`${model}: ${errorMessage}`);
      console.warn(`OpenRouter call failed for model ${model}:`, errorMessage);
    }
  }

  throw new Error(`OpenRouter request failed for all models. ${errors.join(' | ')}`);
}

export function getOpenRouterStatus(): { configured: boolean; model: string } {
  return {
    configured: !!OPENROUTER_API_KEY,
    model: OPENROUTER_MODEL,
  };
}
