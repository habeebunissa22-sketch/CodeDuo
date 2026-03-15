/**
 * Agent Orchestrator - Routes queries to appropriate agents
 */

import { BaseAgent } from './base';
import { wealthCoachAgent } from './wealth-coach';
import { marketAnalystAgent } from './market-analyst';
import { schemeDiscoveryAgent } from './scheme-discovery';
import { eventFinderAgent } from './event-finder';
import type { AgentResult, AgentInfo } from './types';

const agents: BaseAgent[] = [
  wealthCoachAgent,
  marketAnalystAgent,
  schemeDiscoveryAgent,
  eventFinderAgent,
];

export function getAvailableAgents(): AgentInfo[] {
  return agents.map(a => ({
    name: a.name,
    description: a.description,
    icon: getAgentIcon(a.name),
  }));
}

function getAgentIcon(name: string): string {
  const icons: Record<string, string> = {
    'WealthCoach': '💰',
    'MarketAnalyst': '📈',
    'SchemeDiscovery': '📄',
    'EventFinder': '📅',
  };
  return icons[name] || '🤖';
}

function classifyQueryLocally(query: string): { agent: BaseAgent; reasoning: string } {
  const lowerQuery = query.toLowerCase();
  
  // Market related keywords
  if (lowerQuery.match(/stock|share|price|market|nifty|sensex|invest|portfolio|trading|quote|ticker|mutual fund|sip|equity|broker/i)) {
    return { agent: marketAnalystAgent, reasoning: 'Query contains market/investment related keywords' };
  }
  
  // Scheme related keywords
  if (lowerQuery.match(/scholarship|scheme|government|financial aid|fee reimbursement|loan|grant|subsidy|minority|reservation|fellowship|stipend|epass/i)) {
    return { agent: schemeDiscoveryAgent, reasoning: 'Query contains scheme/scholarship related keywords' };
  }
  
  // Event related keywords
  if (lowerQuery.match(/hackathon|workshop|event|competition|conference|webinar|meetup|bizzathon|ideathon|internship fair|career fair/i)) {
    return { agent: eventFinderAgent, reasoning: 'Query contains event related keywords' };
  }
  
  // Default to WealthCoach
  return { agent: wealthCoachAgent, reasoning: 'General finance query, routing to WealthCoach' };
}

export async function orchestrate(userQuery: string): Promise<{
  query: string;
  classification: {
    primaryAgent: string;
    confidence: number;
    reasoning: string;
  };
  agentResults: AgentResult[];
  finalResponse: string;
}> {
  // Classify the query and select the appropriate agent
  const { agent, reasoning } = classifyQueryLocally(userQuery);
  
  // Execute the agent
  const agentResult = await agent.execute(userQuery);
  
  return {
    query: userQuery,
    classification: {
      primaryAgent: agent.name,
      confidence: 0.85,
      reasoning,
    },
    agentResults: [agentResult],
    finalResponse: agentResult.response,
  };
}

export { agents };
