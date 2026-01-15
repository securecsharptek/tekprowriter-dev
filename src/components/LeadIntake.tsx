import { useState } from 'react';
import { ArrowRight, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { LeadData } from '@/types/proposal';

interface LeadIntakeProps {
  onSubmit: (data: LeadData) => void;
  initialData?: LeadData | null;
}

export function LeadIntake({ onSubmit, initialData }: LeadIntakeProps) {
  const [formData, setFormData] = useState<LeadData>(
    initialData ?? {
      jobTitle: '',
      jobDescription: '',
      budget: '',
      notes: '',
      clientQuestions: '',
    }
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.jobTitle.trim()) {
      newErrors.jobTitle = 'Job title is required';
    }
    
    if (!formData.jobDescription.trim()) {
      newErrors.jobDescription = 'Job description is required';
    } else if (formData.jobDescription.trim().length < 50) {
      newErrors.jobDescription = 'Please provide a more detailed description (at least 50 characters)';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
          <FileText className="w-6 h-6 text-primary" />
        </div>
        <h1 className="text-2xl font-semibold text-foreground mb-2">Lead Intake</h1>
        <p className="text-muted-foreground">
          Enter the lead details to analyze and generate a proposal
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="jobTitle" className="input-label">
            Job Title <span className="text-destructive">*</span>
          </label>
          <Input
            id="jobTitle"
            placeholder="e.g., Full-Stack Web Application Development"
            value={formData.jobTitle}
            onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
            className={errors.jobTitle ? 'border-destructive' : ''}
          />
          {errors.jobTitle && (
            <p className="text-sm text-destructive mt-1">{errors.jobTitle}</p>
          )}
        </div>

        <div>
          <label htmlFor="jobDescription" className="input-label">
            Job Description <span className="text-destructive">*</span>
          </label>
          <Textarea
            id="jobDescription"
            placeholder="Describe the project requirements, goals, and any technical specifications..."
            value={formData.jobDescription}
            onChange={(e) => setFormData({ ...formData, jobDescription: e.target.value })}
            className={`min-h-[180px] resize-y ${errors.jobDescription ? 'border-destructive' : ''}`}
          />
          {errors.jobDescription && (
            <p className="text-sm text-destructive mt-1">{errors.jobDescription}</p>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            {formData.jobDescription.length} characters
          </p>
        </div>

        <div>
          <label htmlFor="clientQuestions" className="input-label">
            Client Questions / Required Answers <span className="text-muted-foreground">(optional)</span>
          </label>
          <Textarea
            id="clientQuestions"
            placeholder="Paste any specific questions the client wants answered in the proposal. Each question will be addressed in a dedicated section..."
            value={formData.clientQuestions}
            onChange={(e) => setFormData({ ...formData, clientQuestions: e.target.value })}
            className="min-h-[120px] resize-y"
          />
          <p className="text-xs text-muted-foreground mt-1">
            These questions will be answered directly in the proposal under "Responses to Client Questions"
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="budget" className="input-label">
              Budget <span className="text-muted-foreground">(optional)</span>
            </label>
            <Input
              id="budget"
              placeholder="e.g., $15,000 - $25,000"
              value={formData.budget}
              onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
            />
          </div>

          <div>
            <label htmlFor="notes" className="input-label">
              Notes <span className="text-muted-foreground">(optional)</span>
            </label>
            <Input
              id="notes"
              placeholder="Any additional context or notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>
        </div>

        <div className="pt-4">
          <Button type="submit" className="w-full sm:w-auto" size="lg">
            Analyze Lead
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </form>
    </div>
  );
}
