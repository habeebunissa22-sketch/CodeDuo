/**
 * Agent Types
 */

export interface AgentInfo {
  name: string;
  description: string;
  icon: string;
}

export interface AgentResult {
  agent: string;
  response: string;
  toolCalls?: Array<{
    name: string;
    arguments: Record<string, unknown>;
    result: unknown;
  }>;
}

export interface OrchestratorResult {
  query: string;
  classification: {
    primaryAgent: string;
    confidence: number;
    reasoning: string;
  };
  agentResults: AgentResult[];
  finalResponse: string;
}
