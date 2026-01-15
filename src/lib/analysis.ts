import { LeadData, LeadAnalysis, LeadType, OfferType, SystemDecision, QualificationChecklist, ProposalOutput, Milestone } from '@/types/proposal';

// Keywords for classification
const strategicKeywords = ['enterprise', 'platform', 'scale', 'transformation', 'integration', 'architecture', 'long-term', 'strategic', 'partner'];
const revenueKeywords = ['app', 'application', 'product', 'saas', 'subscription', 'growth', 'launch', 'startup'];
const aiKeywords = ['ai', 'artificial intelligence', 'machine learning', 'ml', 'rag', 'chatbot', 'automation', 'nlp', 'language model', 'gpt'];

export function classifyLead(data: LeadData): LeadType {
  const text = `${data.jobTitle} ${data.jobDescription}`.toLowerCase();
  
  const strategicScore = strategicKeywords.filter(k => text.includes(k)).length;
  const revenueScore = revenueKeywords.filter(k => text.includes(k)).length;
  
  if (strategicScore >= 2) return 'A';
  if (revenueScore >= 2) return 'B';
  return 'C';
}

export function mapToOffer(data: LeadData, leadType: LeadType): OfferType {
  const text = `${data.jobTitle} ${data.jobDescription}`.toLowerCase();
  const hasAI = aiKeywords.some(k => text.includes(k));
  
  if (hasAI) return 'AI / RAG';
  if (leadType === 'A' || leadType === 'B') return 'Growth MVP';
  return 'MVP';
}

export function determineQualification(data: LeadData): QualificationChecklist {
  const budget = data.budget?.toLowerCase() || '';
  const description = data.jobDescription.toLowerCase();
  
  // Simple heuristic checks
  const budgetRealistic = budget.length > 0 ? 
    (budget.includes('k') || budget.includes('000') || parseInt(budget.replace(/\D/g, '')) >= 5000) : null;
  
  const scopePhaseableResult = description.length > 100 && 
    (description.includes('phase') || description.includes('milestone') || description.includes('mvp') || description.length > 300);
  const scopePhaseable: boolean | null = scopePhaseableResult;
  
  const maintenancePotentialResult = description.includes('maintain') || 
    description.includes('support') || 
    description.includes('ongoing') ||
    description.includes('long-term') ||
    description.includes('subscription');
  const maintenancePotential: boolean | null = maintenancePotentialResult;

  return {
    budgetRealistic,
    scopePhaseable,
    maintenancePotential,
  };
}

export function determineDecision(qualification: QualificationChecklist, leadType: LeadType): SystemDecision {
  const { budgetRealistic, scopePhaseable, maintenancePotential } = qualification;
  
  // If budget is explicitly unrealistic, decline or clarify
  if (budgetRealistic === false) return 'decline-or-clarify';
  
  // Strategic leads with good qualification get full proposal
  if (leadType === 'A' && scopePhaseable && maintenancePotential) return 'generate';
  
  // Revenue leads (budget already validated as not false above)
  if (leadType === 'B') return 'generate';
  
  // Cash leads need strict MVP
  if (leadType === 'C') return 'strict-mvp';
  
  // Default to generate for qualified leads
  if (scopePhaseable || budgetRealistic) return 'generate';
  
  return 'decline-or-clarify';
}

export function getLeadTypeLabel(type: LeadType): string {
  const labels: Record<LeadType, string> = {
    'A': 'Strategic',
    'B': 'Revenue',
    'C': 'Cash',
  };
  return labels[type];
}

export function getDecisionLabel(decision: SystemDecision): string {
  const labels: Record<SystemDecision, string> = {
    'generate': 'Generate Full Proposal',
    'strict-mvp': 'Enforce Strict MVP',
    'decline-or-clarify': 'Decline or Ask Clarification',
  };
  return labels[decision];
}

export function analyzeLead(data: LeadData): LeadAnalysis {
  const leadType = classifyLead(data);
  const offerType = mapToOffer(data, leadType);
  const qualification = determineQualification(data);
  const systemDecision = determineDecision(qualification, leadType);

  return {
    leadType,
    leadTypeLabel: getLeadTypeLabel(leadType),
    offerType,
    qualification,
    systemDecision,
    systemDecisionLabel: getDecisionLabel(systemDecision),
  };
}

export function generateMockProposal(data: LeadData, analysis: LeadAnalysis): ProposalOutput {
  const milestones: Milestone[] = [
    {
      name: 'Discovery & Planning',
      scope: 'Requirements gathering, technical architecture, project roadmap',
      duration: '1-2 weeks',
      cost: '$3,500',
      timeline: 'Week 1-2',
    },
    {
      name: 'Core Development',
      scope: `${analysis.offerType} implementation, core features, database setup`,
      duration: '3-4 weeks',
      cost: '$12,000',
      timeline: 'Week 3-6',
    },
    {
      name: 'Integration & Testing',
      scope: 'Third-party integrations, QA testing, bug fixes',
      duration: '1-2 weeks',
      cost: '$4,500',
      timeline: 'Week 7-8',
    },
    {
      name: 'Deployment & Launch',
      scope: 'Production deployment, documentation, handover',
      duration: '1 week',
      cost: '$2,500',
      timeline: 'Week 9',
    },
  ];

  const content = `# Project Proposal: ${data.jobTitle}

## Executive Summary
Based on our analysis of your requirements, we propose a **${analysis.offerType}** engagement. This project has been classified as a **${analysis.leadTypeLabel}** opportunity.

## Project Overview
${data.jobDescription}

## Approach & Methodology
We follow an agile, milestone-based approach that ensures transparency and delivers value incrementally.

## Scope of Work

### Inclusions
- Complete ${analysis.offerType} development
- Responsive design for web and mobile
- Core feature implementation as outlined
- Database design and implementation
- API development and integration
- Quality assurance and testing
- Documentation and knowledge transfer
- 2-week post-launch support

### Exclusions
- Content creation and copywriting
- Third-party service costs (hosting, APIs)
- Features not explicitly mentioned in scope
- Ongoing maintenance (available as separate retainer)
- Custom branding/design assets

## Post-Launch Support
Following deployment, we provide a 2-week warranty period covering:
- Critical bug fixes
- Minor adjustments
- Technical support via email

Extended maintenance packages are available upon request.

## Investment Summary
- **Total Project Cost:** $22,500
- **Timeline:** 9 weeks
- **Payment Terms:** 40% upfront, 30% at midpoint, 30% upon delivery

## Milestone Breakdown
See detailed milestone table below.`;

  return {
    content,
    milestones,
    totalPrice: '$22,500',
    totalTimeline: '9 weeks',
  };
}

export function generateClarificationMessage(data: LeadData): string {
  return `Hi,

Thank you for reaching out about your ${data.jobTitle} project. We're interested in learning more, but need a few clarifications before we can provide an accurate proposal:

1. **Budget Range**: Could you share your approximate budget for this project? This helps us recommend the most suitable approach.

2. **Timeline**: When are you hoping to launch? Are there any hard deadlines we should be aware of?

3. **Scope Priorities**: If we needed to phase the project, which features would be absolutely essential for the first version?

Looking forward to your response so we can put together a tailored proposal.

Best regards,
The Team`;
}

export function generateDeclineMessage(data: LeadData): string {
  return `Hi,

Thank you for considering us for your ${data.jobTitle} project. After reviewing the requirements, we've determined that this opportunity isn't the right fit for our current capacity and expertise.

We appreciate you thinking of us and wish you the best of luck with your project. If your requirements change in the future, please don't hesitate to reach out.

Best regards,
The Team`;
}
