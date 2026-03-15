// Types for FINPILOT

export interface UserProfile {
  age: number;
  studyLevel: string;
  monthlyIncome: number;
  monthlyExpenses: number;
  riskAppetite: 'low' | 'medium' | 'high';
  location: string;
  preferredLanguage?: string;
}

export interface CoachResponse {
  summary: string;
  localTip: string;
  actionPlan: string[];
  suggestedTools: string[];
  disclaimer: string;
}

export interface Scheme {
  id: string;
  name: string;
  category: string;
  description: string;
  eligibility: string;
  benefits: string;
  applicationLink: string;
  tags: string[];
  region: string;
}

export interface StudentEvent {
  id: string;
  title: string;
  eventType: 'hackathon' | 'workshop' | 'webinar' | 'competition' | 'bizzathon';
  date: string;
  location: string;
  description: string;
  prizes?: string;
  registrationLink: string;
  eligibility?: string;
  deadline?: string;
  tags: string[];
}

export interface StockQuote {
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

export interface StockHistory {
  symbol: string;
  data: Array<{
    date: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
  }>;
}

export interface MarketIndex {
  name: string;
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}

export interface SimulationResult {
  futureValue: number;
  totalInvestment: number;
  returns: number;
  breakdown: Array<{
    year: number;
    invested: number;
    value: number;
  }>;
}

export interface ProgressEvent {
  id: string;
  module: string;
  action: string;
  details?: string;
  createdAt: string;
}

export interface Dashboard {
  totalSessions: number;
  modulesCompleted: number;
  quizScores: number[];
  recentActivity: ProgressEvent[];
}

export interface AgentMessage {
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  name?: string;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
}

export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

export interface ToolResult {
  tool_call_id: string;
  role: 'tool';
  content: string;
}

export interface AgentConfig {
  name: string;
  description: string;
  systemPrompt: string;
  tools: string[];
}

export interface AgentResponse {
  agent: string;
  content: string;
  toolCalls?: ToolCall[];
  toolResults?: ToolResult[];
}
