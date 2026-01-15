import { useState } from 'react';
import { Copy, Check, MessageSquare, XCircle, RotateCcw, ArrowLeft, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { OutputType } from '@/types/proposal';
import { toast } from 'sonner';

interface MessageOutputProps {
  type: OutputType;
  content: string;
  onStartOver: () => void;
  onBackToAnalysis: () => void;
  onBackToIntake: () => void;
}

export function MessageOutput({ type, content, onStartOver, onBackToAnalysis, onBackToIntake }: MessageOutputProps) {
  const [editedContent, setEditedContent] = useState(content);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(editedContent);
    setCopied(true);
    toast.success('Message copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const isClarification = type === 'clarification';
  const Icon = isClarification ? MessageSquare : XCircle;
  const title = isClarification ? 'Clarification Message' : 'Decline Message';
  const description = isClarification
    ? 'A message with up to 3 clarifying questions'
    : 'A polite decline message';

  return (
    <div className="animate-fade-in max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full mb-4 ${
          isClarification ? 'bg-warning/10' : 'bg-destructive/10'
        }`}>
          <Icon className={`w-6 h-6 ${isClarification ? 'text-warning' : 'text-destructive'}`} />
        </div>
        <h1 className="text-2xl font-semibold text-foreground mb-2">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>

      <div className="card-elevated p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title mb-0">Message Content</h3>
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
          value={editedContent}
          onChange={(e) => setEditedContent(e.target.value)}
          className="min-h-[300px] resize-y"
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button onClick={onBackToIntake} variant="outline">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Lead Intake
        </Button>
        <Button onClick={onBackToAnalysis} variant="outline">
          <FileText className="w-4 h-4 mr-2" />
          Back to Analysis
        </Button>
        <Button onClick={onStartOver} variant="outline">
          <RotateCcw className="w-4 h-4 mr-2" />
          Start Over
        </Button>
      </div>
    </div>
  );
}
