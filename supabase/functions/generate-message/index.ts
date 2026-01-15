// @ts-nocheck - Deno imports are resolved at runtime by Supabase Edge Functions
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface MessageInput {
  type: 'clarification' | 'decline';
  jobTitle: string;
  jobDescription: string;
  budget?: string;
  notes?: string;
  reasoning?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const input = await req.json() as MessageInput;

    // Azure OpenAI Configuration
    const AZURE_OPENAI_ENDPOINT = Deno.env.get('AZURE_OPENAI_ENDPOINT');
    const AZURE_OPENAI_API_KEY = Deno.env.get('AZURE_OPENAI_API_KEY');
    const AZURE_OPENAI_DEPLOYMENT_NAME = Deno.env.get('AZURE_OPENAI_DEPLOYMENT_NAME') || 'gpt-4o-mini';
    const AZURE_OPENAI_API_VERSION = Deno.env.get('AZURE_OPENAI_API_VERSION') || '2024-12-01-preview';

    if (!AZURE_OPENAI_ENDPOINT || !AZURE_OPENAI_API_KEY) {
      throw new Error('Azure OpenAI credentials are not configured');
    }

    const isClarification = input.type === 'clarification';

    const systemPrompt = isClarification
      ? `You are a professional business development representative. Generate a clarification message for a potential client.

RULES:
- Be professional and friendly
- Ask a MAXIMUM of 3 specific, actionable questions
- Questions should help qualify the lead for a proposal
- Focus on: budget, timeline, scope priorities, technical requirements
- Keep the message concise
- End with a positive note

Format as a professional email/message. Return plain text, not JSON.`
      : `You are a professional business development representative. Generate a polite decline message.

RULES:
- Be respectful and professional
- Do NOT burn bridges - they may have other projects
- Briefly explain why it's not a fit (capacity, expertise, timing)
- Wish them well
- Leave door open for future opportunities
- Keep it brief (3-4 short paragraphs max)

Format as a professional email/message. Return plain text, not JSON.`;

    const userMessage = `Generate a ${input.type} message for:

Job Title: ${input.jobTitle}
Job Description: ${input.jobDescription}
Budget: ${input.budget || 'Not provided'}
Notes: ${input.notes || 'None'}
${input.reasoning ? `Analysis Notes: ${input.reasoning}` : ''}`;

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
        temperature: 0.6,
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

    return new Response(
      JSON.stringify({ message: content.trim() }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error generating message:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Failed to generate message' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
