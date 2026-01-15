// @ts-nocheck - Deno imports are resolved at runtime by Supabase Edge Functions
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface LeadInput {
  jobTitle: string;
  jobDescription: string;
  budget?: string;
  notes?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { jobTitle, jobDescription, budget, notes } = await req.json() as LeadInput;

    if (!jobTitle || !jobDescription) {
      return new Response(
        JSON.stringify({ error: 'Job title and description are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Azure OpenAI Configuration
    const AZURE_OPENAI_ENDPOINT = Deno.env.get('AZURE_OPENAI_ENDPOINT');
    const AZURE_OPENAI_API_KEY = Deno.env.get('AZURE_OPENAI_API_KEY');
    const AZURE_OPENAI_DEPLOYMENT_NAME = Deno.env.get('AZURE_OPENAI_DEPLOYMENT_NAME') || 'gpt-4o-mini';
    const AZURE_OPENAI_API_VERSION = Deno.env.get('AZURE_OPENAI_API_VERSION') || '2024-12-01-preview';

    if (!AZURE_OPENAI_ENDPOINT || !AZURE_OPENAI_API_KEY) {
      throw new Error('Azure OpenAI credentials are not configured');
    }

    const systemPrompt = `You are a lead qualification AI for Csharptek (www.csharptek.com), a software development company based in Ranchi, India. The CEO is analyzing Upwork leads.

COMPANY CONTEXT:
- Top Rated Plus profiles on Upwork (both freelance and agency)
- Hourly rate: $20-25/hour
- Microsoft Solution Partner designations: Digital & App Innovation, Data & AI, Infrastructure
- Core expertise: AI/LLM implementation, Azure solutions, custom software, mobile apps
- Development tools: Cursor, Copilot, Lovable
- Team works in parallel for faster delivery
- Excellent client reviews in AI, Medical/Healthcare apps, and custom development

CLIENT TESTIMONIALS (for reference):
1. "AI and Medical Scribe mobile app - thoroughly impressed with exceptional quality, comprehensive scope, and innovative features. User Experience Mastery with consistent design system, intuitive interface, responsive design, and accessibility."
2. "App Development - performed very efficiently with prompt support for updates. Highly recommend."
3. "Experience with Medical AI is outstanding."

CLASSIFICATION RULES:
- Type A (Strategic): Enterprise projects, platform builds, long-term partnerships, large scope transformations, AI/LLM implementations, Azure infrastructure projects
- Type B (Revenue): Product development, SaaS apps, startup MVPs with growth potential, mobile apps, healthcare/medical software
- Type C (Cash): Quick fixes, small projects, one-off tasks, unclear scope, very low budget

OFFER MAPPING (based on company rates $20-25/hr):
- MVP: Simple applications, clear requirements, budget-conscious clients ($8,000-$25,000 typical range, 4-8 weeks)
- Growth MVP: Scalable products, startups with funding, feature-rich applications ($25,000-$75,000 typical range, 8-16 weeks)
- AI / RAG: Projects involving AI, LLM, machine learning, chatbots, automation, NLP, Azure AI services ($35,000-$120,000 typical range, 10-20 weeks)

QUALIFICATION CHECKS:
- Budget Realistic: true if budget >= $5,000 or mentions "k" or reasonable range; false if very low or unrealistic for scope; null if not provided
- Scope Phaseable: true if project can be broken into milestones; false if too vague, too simple, or impossible to phase
- Maintenance Potential: true if ongoing support/updates likely (SaaS, mobile apps, AI systems); false otherwise

DECISION RULES:
- If 2+ qualification checks are NO (false): return "strict-mvp" (reduce scope, not quality)
- If budget is explicitly unrealistic for stated scope: return "decline-or-clarify"
- If scope appears larger than budget (assume this is common): return "strict-mvp"
- If Type A with good qualifications: return "generate"
- If Type B with reasonable budget: return "generate"
- If Type C or unclear: return "strict-mvp"
- Default: "generate"

BUDGET ESTIMATION RULES (based on $20-25/hr team rate):
- Estimate realistic internal build range (min-max) based on:
  - Implied scope complexity from job description
  - Selected offer type pricing guidelines
  - Number of likely milestones (3-5 typically)
  - Integration complexity, custom features, third-party services
  - Parallel team work capability (can reduce timeline, not cost)
- Round to nearest $1,000
- Always assume scope > budget unless proven otherwise

EXPLANATION GUIDELINES:
- Keep explanations human-readable and non-technical (1-2 sentences max)
- Focus on the "why" behind each decision
- Use clear, simple language a non-technical stakeholder would understand
- Mention relevant company strengths if applicable (Azure expertise, AI experience, mobile app track record)

Respond with ONLY valid JSON matching this structure:
{
  "leadType": "A" | "B" | "C",
  "leadTypeLabel": "Strategic" | "Revenue" | "Cash",
  "leadTypeExplanation": "1-2 sentence explanation of why this classification was chosen",
  "offerType": "MVP" | "Growth MVP" | "AI / RAG",
  "offerTypeExplanation": "1-2 sentence explanation of why this offer type fits best",
  "qualification": {
    "budgetRealistic": true | false | null,
    "scopePhaseable": true | false | null,
    "maintenancePotential": true | false | null
  },
  "estimatedBudgetMin": "$XX,XXX",
  "estimatedBudgetMax": "$XX,XXX",
  "estimatedBudgetExplanation": "1 sentence explaining why this range was estimated based on scope and team rates",
  "systemDecision": "generate" | "strict-mvp" | "decline-or-clarify",
  "systemDecisionLabel": "Generate Full Proposal" | "Enforce Strict MVP" | "Decline or Ask Clarification",
  "systemDecisionExplanation": "1-2 sentence explanation of why this decision was made",
  "reasoning": "Brief explanation of classification"
}`;

    const userMessage = `Analyze this Upwork lead:

Job Title: ${jobTitle}

Job Description: ${jobDescription}

Budget: ${budget || 'Not provided'}

Notes: ${notes || 'None'}`;

    // Construct Azure OpenAI API URL
    const apiUrl = `${AZURE_OPENAI_ENDPOINT.replace(/\/$/, '')}/openai/deployments/${AZURE_OPENAI_DEPLOYMENT_NAME}/chat/completions?api-version=${AZURE_OPENAI_API_VERSION}`;

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'api-key': AZURE_OPENAI_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const errorText = await response.text();
      console.error('Azure OpenAI error:', response.status, errorText);
      throw new Error(`Azure OpenAI error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('No content in AI response');
    }

    // Parse JSON from response (handle markdown code blocks)
    let analysisJson = content;
    if (content.includes('```')) {
      const match = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (match) {
        analysisJson = match[1].trim();
      }
    }

    const analysis = JSON.parse(analysisJson);

    return new Response(
      JSON.stringify(analysis),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error analyzing lead:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Failed to analyze lead' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
