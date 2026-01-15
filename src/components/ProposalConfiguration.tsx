import { useState } from 'react';
import { ArrowRight, Settings, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ProposalConfig } from '@/types/proposal';

interface ProposalConfigurationProps {
  onSubmit: (config: ProposalConfig) => void;
  onBack: () => void;
}

const PROPOSAL_RULES = [
  'Must be milestone-based',
  'Must include cost and duration per milestone',
  'Must include inclusions and exclusions',
  'Must include post-launch support',
  'Must end with a milestone table',
];

export function ProposalConfiguration({ onSubmit, onBack }: ProposalConfigurationProps) {
  const [config, setConfig] = useState<ProposalConfig>({
    targetBudget: '',
    timeline: '',
    notesToAI: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(config);
  };

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
          <Settings className="w-6 h-6 text-primary" />
        </div>
        <h1 className="text-2xl font-semibold text-foreground mb-2">Proposal Configuration</h1>
        <p className="text-muted-foreground">
          Configure optional parameters before generating the proposal
        </p>
      </div>

      {/* Proposal Rules */}
      <div className="card-elevated p-6 mb-6">
        <h3 className="section-title">Proposal Rules (Fixed)</h3>
        <div className="space-y-2">
          {PROPOSAL_RULES.map((rule, index) => (
            <div key={index} className="flex items-center gap-3 text-sm">
              <CheckCircle className="w-4 h-4 text-success flex-shrink-0" />
              <span>{rule}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Configuration Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card-elevated p-6">
          <h3 className="section-title">Optional Configuration</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="targetBudget" className="input-label">
                Target Budget
              </label>
              <Input
                id="targetBudget"
                placeholder="e.g., $20,000"
                value={config.targetBudget}
                onChange={(e) => setConfig({ ...config, targetBudget: e.target.value })}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Override the calculated budget if needed
              </p>
            </div>

            <div>
              <label htmlFor="timeline" className="input-label">
                Timeline (weeks)
              </label>
              <Input
                id="timeline"
                placeholder="e.g., 8"
                value={config.timeline}
                onChange={(e) => setConfig({ ...config, timeline: e.target.value })}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Target project duration in weeks
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="notesToAI" className="input-label">
              Notes to AI
            </label>
            <Textarea
              id="notesToAI"
              placeholder="Any specific instructions or context for the proposal generation..."
              value={config.notesToAI}
              onChange={(e) => setConfig({ ...config, notesToAI: e.target.value })}
              className="min-h-[100px] resize-y"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Additional context to customize the proposal
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button type="button" variant="outline" onClick={onBack}>
            Back
          </Button>
          <div className="flex-1" />
          <Button type="submit" size="lg">
            Generate Proposal
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </form>
    </div>
  );
}
