export enum AgentStatus {
  IDLE = 'IDLE',
  ANALYZING_VISUALS = 'ANALYZING_VISUALS',
  PLANNING_ARCHITECTURE = 'PLANNING_ARCHITECTURE',
  GENERATING_CODE = 'GENERATING_CODE',
  REVIEWING_DEPENDENCIES = 'REVIEWING_DEPENDENCIES',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface AgentStep {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'active' | 'completed' | 'error';
  modelUsed: string;
  icon: string;
  logs: string[];
}

export interface ProcessingState {
  status: AgentStatus;
  currentStepIndex: number;
  steps: AgentStep[];
  error?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface GeneratedResult {
  code: string;
  explanation: string;
  architecturePlan: string;
  groundingLinks?: Array<{ title: string; url: string }>;
}