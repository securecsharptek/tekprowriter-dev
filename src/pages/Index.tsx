import { useState } from 'react';
import { StepIndicator } from '@/components/StepIndicator';
import { LeadIntake } from '@/components/LeadIntake';
import { LeadAnalysisView } from '@/components/LeadAnalysisView';
import { ProposalConfiguration } from '@/components/ProposalConfiguration';
import { ProposalOutput } from '@/components/ProposalOutput';
import { MessageOutput } from '@/components/MessageOutput';
import logo from '@/assets/logo.png';
import {
  WorkflowState,
  LeadData,
  ProposalConfig,
  OutputType,
} from '@/types/proposal';
import {
  analyzeLeadAPI,
  generateProposalAPI,
  generateMessageAPI,
} from '@/lib/api';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const STEPS = [
  { number: 1, label: 'Lead Intake' },
  { number: 2, label: 'Analysis' },
  { number: 3, label: 'Configure' },
  { number: 4, label: 'Output' },
];

export default function Index() {
  const [state, setState] = useState<WorkflowState>({
    step: 1,
    leadData: null,
    analysis: null,
    decisionOverride: null,
    config: null,
    output: null,
    outputType: null,
  });

  const [messageContent, setMessageContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  const handleLeadSubmit = async (data: LeadData) => {
    setIsLoading(true);
    setLoadingMessage('Analyzing lead with AI...');
    
    try {
      const analysis = await analyzeLeadAPI(data);
      setState({
        ...state,
        step: 2,
        leadData: data,
        analysis,
      });
      toast.success('Lead analyzed successfully');
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to analyze lead');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  const handleGenerateProposal = () => {
    setState({ ...state, step: 3 });
  };

  const handleGenerateClarification = async () => {
    if (!state.leadData || !state.analysis) return;
    
    setIsLoading(true);
    setLoadingMessage('Generating clarification questions...');
    
    try {
      const message = await generateMessageAPI(
        'clarification',
        state.leadData,
        state.analysis.reasoning
      );
      setMessageContent(message);
      setState({ ...state, step: 4, outputType: 'clarification' });
      toast.success('Clarification message generated');
    } catch (error) {
      console.error('Clarification error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to generate clarification');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  const handleDecline = async () => {
    if (!state.leadData) return;
    
    setIsLoading(true);
    setLoadingMessage('Generating decline message...');
    
    try {
      const message = await generateMessageAPI(
        'decline',
        state.leadData,
        state.analysis?.reasoning
      );
      setMessageContent(message);
      setState({ ...state, step: 4, outputType: 'decline' });
      toast.success('Decline message generated');
    } catch (error) {
      console.error('Decline error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to generate decline message');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  const handleConfigSubmit = async (config: ProposalConfig) => {
    if (!state.leadData || !state.analysis) return;
    
    setIsLoading(true);
    setLoadingMessage('Generating proposal...');
    
    try {
      const effectiveDecision = state.decisionOverride ?? state.analysis.systemDecision;
      const isStrictMVP = effectiveDecision === 'strict-mvp';
      const proposal = await generateProposalAPI(
        state.leadData,
        state.analysis,
        config,
        isStrictMVP
      );
      setState({
        ...state,
        step: 4,
        config,
        output: proposal,
        outputType: 'proposal',
      });
      toast.success('Proposal generated successfully');
    } catch (error) {
      console.error('Proposal error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to generate proposal');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  const handleBack = () => {
    setState({ ...state, step: Math.max(1, state.step - 1) });
  };

  const handleStartOver = () => {
    setState({
      step: 1,
      leadData: null,
      analysis: null,
      decisionOverride: null,
      config: null,
      output: null,
      outputType: null,
    });
    setMessageContent('');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="card-elevated p-8 flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-foreground font-medium">{loadingMessage}</p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <img src={logo} alt="TEK ProWriter" className="w-10 h-10 object-contain" />
            <div>
              <h1 className="font-semibold text-foreground">Proposal Decision Engine</h1>
              <p className="text-xs text-muted-foreground">TEK ProWriter • Internal Tool</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container max-w-5xl mx-auto px-4 py-8">
        <StepIndicator steps={STEPS} currentStep={state.step} />

        <div className="card-elevated p-6 sm:p-8">
          {state.step === 1 && <LeadIntake onSubmit={handleLeadSubmit} initialData={state.leadData} />}

          {state.step === 2 && state.leadData && state.analysis && (
            <LeadAnalysisView
              leadData={state.leadData}
              analysis={state.analysis}
              decisionOverride={state.decisionOverride}
              onDecisionOverride={(decision) => setState({ ...state, decisionOverride: decision })}
              onGenerateProposal={handleGenerateProposal}
              onGenerateClarification={handleGenerateClarification}
              onDecline={handleDecline}
              onBack={handleBack}
            />
          )}

          {state.step === 3 && (
            <ProposalConfiguration onSubmit={handleConfigSubmit} onBack={handleBack} />
          )}

          {state.step === 4 && state.outputType === 'proposal' && state.analysis && state.output && (
            <ProposalOutput
              analysis={state.analysis}
              proposal={state.output}
              onStartOver={handleStartOver}
            />
          )}

          {state.step === 4 && (state.outputType === 'clarification' || state.outputType === 'decline') && (
            <MessageOutput
              type={state.outputType}
              content={messageContent}
              onStartOver={handleStartOver}
              onBackToAnalysis={() => setState({ ...state, step: 2 })}
              onBackToIntake={() => setState({ ...state, step: 1 })}
            />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-auto">
        <div className="container max-w-5xl mx-auto px-4 py-4">
          <p className="text-xs text-muted-foreground text-center">
            Internal use only • Proposal Decision Engine • Powered by AI
          </p>
        </div>
      </footer>
    </div>
  );
}
