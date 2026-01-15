export type LeadType = 'A' | 'B' | 'C';

export type OfferType = 'MVP' | 'Growth MVP' | 'AI / RAG';

export type SystemDecision = 'generate' | 'strict-mvp' | 'decline-or-clarify';

export interface LeadData {
  jobTitle: string;
  jobDescription: string;
  budget?: string;
  notes?: string;
  clientQuestions?: string;
}

export interface QualificationChecklist {
  budgetRealistic: boolean | null;
  scopePhaseable: boolean | null;
  maintenancePotential: boolean | null;
}

export interface LeadAnalysis {
  leadType: LeadType;
  leadTypeLabel: string;
  leadTypeExplanation?: string;
  offerType: OfferType;
  offerTypeExplanation?: string;
  qualification: QualificationChecklist;
  estimatedBudgetMin?: string;
  estimatedBudgetMax?: string;
  estimatedBudgetExplanation?: string;
  systemDecision: SystemDecision;
  systemDecisionLabel: string;
  systemDecisionExplanation?: string;
  reasoning?: string;
}

export const SYSTEM_DECISION_OPTIONS: { value: SystemDecision; label: string }[] = [
  { value: 'generate', label: 'Generate Full Proposal' },
  { value: 'strict-mvp', label: 'Enforce Strict MVP' },
  { value: 'decline-or-clarify', label: 'Decline or Ask Clarification' },
];

export interface ProposalConfig {
  targetBudget?: string;
  timeline?: string;
  notesToAI?: string;
}

export interface Milestone {
  name: string;
  scope: string;
  duration: string;
  cost: string;
  timeline: string;
}

export interface ProposalOutput {
  content: string;
  milestones: Milestone[];
  totalPrice: string;
  totalTimeline: string;
}

export type OutputType = 'proposal' | 'clarification' | 'decline';

export interface WorkflowState {
  step: number;
  leadData: LeadData | null;
  analysis: LeadAnalysis | null;
  decisionOverride: SystemDecision | null;
  config: ProposalConfig | null;
  output: ProposalOutput | null;
  outputType: OutputType | null;
}
