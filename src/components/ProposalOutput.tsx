import { useState } from 'react';
import { Copy, Check, FileText, RotateCcw, Table } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { LeadAnalysis, ProposalOutput as ProposalOutputType } from '@/types/proposal';
import { toast } from 'sonner';

interface ProposalOutputProps {
  analysis: LeadAnalysis;
  proposal: ProposalOutputType;
  onStartOver: () => void;
}

export function ProposalOutput({ analysis, proposal, onStartOver }: ProposalOutputProps) {
  const [content, setContent] = useState(proposal.content);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const fullContent = `${content}\n\n## Milestone Table\n\n| Milestone | Scope | Duration | Cost | Timeline |\n|-----------|-------|----------|------|----------|\n${proposal.milestones.map(m => `| ${m.name} | ${m.scope} | ${m.duration} | ${m.cost} | ${m.timeline} |`).join('\n')}`;
    
    await navigator.clipboard.writeText(fullContent);
    setCopied(true);
    toast.success('Proposal copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
          <FileText className="w-6 h-6 text-primary" />
        </div>
        <h1 className="text-2xl font-semibold text-foreground mb-2">Proposal Output</h1>
        <p className="text-muted-foreground">
          Review and edit your proposal before copying
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card-elevated p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title mb-0">Proposal Content</h3>
              <Button onClick={handleCopy} variant="outline" size="sm">
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </>
                )}
              </Button>
            </div>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[400px] font-mono text-sm resize-y"
            />
          </div>

          {/* Milestone Table */}
          <div className="card-elevated p-6">
            <div className="flex items-center gap-2 mb-4">
              <Table className="w-5 h-5 text-primary" />
              <h3 className="section-title mb-0">Milestone Table</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-semibold">Milestone</th>
                    <th className="text-left py-3 px-4 font-semibold">Scope</th>
                    <th className="text-left py-3 px-4 font-semibold">Duration</th>
                    <th className="text-left py-3 px-4 font-semibold">Cost</th>
                    <th className="text-left py-3 px-4 font-semibold">Timeline</th>
                  </tr>
                </thead>
                <tbody>
                  {proposal.milestones.map((milestone, index) => (
                    <tr key={index} className="border-b border-border last:border-0">
                      <td className="py-3 px-4 font-medium">{milestone.name}</td>
                      <td className="py-3 px-4 text-muted-foreground">{milestone.scope}</td>
                      <td className="py-3 px-4">{milestone.duration}</td>
                      <td className="py-3 px-4 font-medium">{milestone.cost}</td>
                      <td className="py-3 px-4">{milestone.timeline}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sticky Summary Panel */}
        <div className="lg:col-span-1">
          <div className="summary-panel sticky top-6">
            <h3 className="font-semibold text-foreground mb-4">Summary</h3>
            
            <div className="space-y-4">
              <div>
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Lead Type
                </span>
                <p className="text-lg font-semibold mt-1">
                  Type {analysis.leadType} – {analysis.leadTypeLabel}
                </p>
              </div>

              <div>
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Offer Type
                </span>
                <p className="text-lg font-semibold mt-1">{analysis.offerType}</p>
              </div>

              <div className="pt-4 border-t border-border">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Total Price
                </span>
                <p className="text-2xl font-bold text-primary mt-1">{proposal.totalPrice}</p>
              </div>

              <div>
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Timeline
                </span>
                <p className="text-lg font-semibold mt-1">{proposal.totalTimeline}</p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-border">
              <Button onClick={onStartOver} variant="outline" className="w-full">
                <RotateCcw className="w-4 h-4 mr-2" />
                Start Over
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
