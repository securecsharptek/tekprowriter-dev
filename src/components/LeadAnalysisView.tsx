import { Check, X, Minus, ArrowRight, MessageSquare, XCircle, Zap, Info, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LeadData, LeadAnalysis, SystemDecision, SYSTEM_DECISION_OPTIONS } from '@/types/proposal';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface LeadAnalysisViewProps {
  leadData: LeadData;
  analysis: LeadAnalysis;
  decisionOverride: SystemDecision | null;
  onDecisionOverride: (decision: SystemDecision) => void;
  onGenerateProposal: () => void;
  onGenerateClarification: () => void;
  onDecline: () => void;
  onBack: () => void;
}

export function LeadAnalysisView({
  leadData,
  analysis,
  decisionOverride,
  onDecisionOverride,
  onGenerateProposal,
  onGenerateClarification,
  onDecline,
  onBack,
}: LeadAnalysisViewProps) {
  const effectiveDecision = decisionOverride ?? analysis.systemDecision;

  const getLeadTypeStyles = (type: string) => {
    switch (type) {
      case 'A':
        return 'lead-type-strategic';
      case 'B':
        return 'lead-type-revenue';
      case 'C':
        return 'lead-type-cash';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getQualificationIcon = (value: boolean | null) => {
    if (value === true) return <Check className="w-4 h-4 text-success" />;
    if (value === false) return <X className="w-4 h-4 text-destructive" />;
    return <Minus className="w-4 h-4 text-muted-foreground" />;
  };

  const getQualificationLabel = (value: boolean | null) => {
    if (value === true) return 'Yes';
    if (value === false) return 'No';
    return 'Unknown';
  };

  const getDecisionStyles = (decision: SystemDecision) => {
    switch (decision) {
      case 'generate':
        return 'bg-success/10 text-success';
      case 'strict-mvp':
        return 'bg-warning/10 text-warning';
      case 'decline-or-clarify':
        return 'bg-destructive/10 text-destructive';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
          <Zap className="w-6 h-6 text-primary" />
        </div>
        <h1 className="text-2xl font-semibold text-foreground mb-2">Lead Analysis</h1>
        <p className="text-muted-foreground">
          Review the automated analysis and choose your action
        </p>
      </div>

      {/* Lead Summary */}
      <div className="card-elevated p-6 mb-6">
        <h3 className="text-sm font-medium text-muted-foreground mb-2">Lead Summary</h3>
        <h2 className="text-xl font-semibold text-foreground mb-2">{leadData.jobTitle}</h2>
        <p className="text-muted-foreground text-sm line-clamp-3">{leadData.jobDescription}</p>
        {leadData.budget && (
          <p className="text-sm mt-2">
            <span className="text-muted-foreground">Budget:</span>{' '}
            <span className="font-medium">{leadData.budget}</span>
          </p>
        )}
      </div>

      {/* Classification & Offer */}
      <TooltipProvider delayDuration={200}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="card-elevated p-6">
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-sm font-medium text-muted-foreground">Lead Classification</h3>
              {analysis.leadTypeExplanation && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button type="button" className="text-muted-foreground hover:text-foreground transition-colors">
                      <Info className="w-4 h-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">{analysis.leadTypeExplanation}</p>
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className={cn('px-3 py-1.5 rounded-full text-sm font-semibold', getLeadTypeStyles(analysis.leadType))}>
                Type {analysis.leadType}
              </span>
              <span className="text-lg font-medium">{analysis.leadTypeLabel}</span>
            </div>
          </div>

          <div className="card-elevated p-6">
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-sm font-medium text-muted-foreground">Recommended Offer</h3>
              {analysis.offerTypeExplanation && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button type="button" className="text-muted-foreground hover:text-foreground transition-colors">
                      <Info className="w-4 h-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">{analysis.offerTypeExplanation}</p>
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="px-3 py-1.5 rounded-full text-sm font-semibold bg-primary/10 text-primary">
                {analysis.offerType}
              </span>
            </div>
          </div>
        </div>

        {/* Estimated Build Range */}
        {(analysis.estimatedBudgetMin || analysis.estimatedBudgetMax) && (
          <div className="card-elevated p-6 mb-6 border-l-4 border-l-primary/50">
            <div className="flex items-center gap-2 mb-3">
              <DollarSign className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-medium text-muted-foreground">Estimated Build Range</h3>
              {analysis.estimatedBudgetExplanation && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button type="button" className="text-muted-foreground hover:text-foreground transition-colors">
                      <Info className="w-4 h-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p className="text-sm">{analysis.estimatedBudgetExplanation}</p>
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-foreground">
                {analysis.estimatedBudgetMin} – {analysis.estimatedBudgetMax}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2 italic">
              Internal guidance only — not a quoted price
            </p>
          </div>
        )}
      </TooltipProvider>

      {/* Qualification Checklist */}
      <div className="card-elevated p-6 mb-6">
        <h3 className="section-title">Qualification Checklist</h3>
        <div className="space-y-3">
          <div className="qualification-item">
            <span className="text-sm font-medium">Budget Realistic</span>
            <div className="flex items-center gap-2">
              {getQualificationIcon(analysis.qualification.budgetRealistic)}
              <span className="text-sm text-muted-foreground">
                {getQualificationLabel(analysis.qualification.budgetRealistic)}
              </span>
            </div>
          </div>
          <div className="qualification-item">
            <span className="text-sm font-medium">Scope Phaseable</span>
            <div className="flex items-center gap-2">
              {getQualificationIcon(analysis.qualification.scopePhaseable)}
              <span className="text-sm text-muted-foreground">
                {getQualificationLabel(analysis.qualification.scopePhaseable)}
              </span>
            </div>
          </div>
          <div className="qualification-item">
            <span className="text-sm font-medium">Maintenance Potential</span>
            <div className="flex items-center gap-2">
              {getQualificationIcon(analysis.qualification.maintenancePotential)}
              <span className="text-sm text-muted-foreground">
                {getQualificationLabel(analysis.qualification.maintenancePotential)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* System Decision with Override */}
      <div className="card-elevated p-6 mb-8">
        <TooltipProvider delayDuration={200}>
          <div className="flex items-center gap-2 mb-3">
            <h3 className="text-sm font-medium text-muted-foreground">System Decision</h3>
            {analysis.systemDecisionExplanation && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button type="button" className="text-muted-foreground hover:text-foreground transition-colors">
                    <Info className="w-4 h-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-xs">
                  <p className="text-sm">{analysis.systemDecisionExplanation}</p>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        </TooltipProvider>

        {/* Original System Recommendation */}
        <div className={cn(
          'px-4 py-3 rounded-lg text-center font-semibold mb-4',
          getDecisionStyles(analysis.systemDecision)
        )}>
          {analysis.systemDecisionLabel}
          {decisionOverride && decisionOverride !== analysis.systemDecision && (
            <span className="block text-xs font-normal mt-1 opacity-75">
              (Original recommendation)
            </span>
          )}
        </div>

        {/* Override Dropdown */}
        <div className="border-t border-border pt-4">
          <label className="text-sm font-medium text-foreground block mb-2">
            Override Decision
          </label>
          <Select
            value={effectiveDecision}
            onValueChange={(value) => onDecisionOverride(value as SystemDecision)}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SYSTEM_DECISION_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                  {option.value === analysis.systemDecision && (
                    <span className="text-muted-foreground ml-2">(recommended)</span>
                  )}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground mt-2">
            Your selection will be used for proposal or message generation
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
        <div className="flex-1" />
        <Button variant="outline" onClick={onDecline}>
          <XCircle className="w-4 h-4 mr-2" />
          Decline
        </Button>
        <Button variant="outline" onClick={onGenerateClarification}>
          <MessageSquare className="w-4 h-4 mr-2" />
          Generate Clarification
        </Button>
        <Button onClick={onGenerateProposal}>
          Generate Proposal
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
