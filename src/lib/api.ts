import { supabase } from '@/integrations/supabase/client';
import { LeadData, LeadAnalysis, ProposalConfig, ProposalOutput } from '@/types/proposal';

export async function analyzeLeadAPI(data: LeadData): Promise<LeadAnalysis> {
  const { data: result, error } = await supabase.functions.invoke('analyze-lead', {
    body: data,
  });

  if (error) {
    console.error('Lead analysis error:', error);
    throw new Error(error.message || 'Failed to analyze lead');
  }

  if (result.error) {
    throw new Error(result.error);
  }

  return result as LeadAnalysis;
}

export async function generateProposalAPI(
  leadData: LeadData,
  analysis: LeadAnalysis,
  config: ProposalConfig,
  isStrictMVP: boolean = false
): Promise<ProposalOutput> {
  const { data: result, error } = await supabase.functions.invoke('generate-proposal', {
    body: {
      ...leadData,
      leadType: analysis.leadType,
      leadTypeLabel: analysis.leadTypeLabel,
      offerType: analysis.offerType,
      targetBudget: config.targetBudget,
      timeline: config.timeline,
      notesToAI: config.notesToAI,
      isStrictMVP,
      clientQuestions: leadData.clientQuestions,
    },
  });

  if (error) {
    console.error('Proposal generation error:', error);
    throw new Error(error.message || 'Failed to generate proposal');
  }

  if (result.error) {
    throw new Error(result.error);
  }

  return result as ProposalOutput;
}

export async function generateMessageAPI(
  type: 'clarification' | 'decline',
  leadData: LeadData,
  reasoning?: string
): Promise<string> {
  const { data: result, error } = await supabase.functions.invoke('generate-message', {
    body: {
      type,
      ...leadData,
      reasoning,
    },
  });

  if (error) {
    console.error('Message generation error:', error);
    throw new Error(error.message || 'Failed to generate message');
  }

  if (result.error) {
    throw new Error(result.error);
  }

  return result.message;
}
