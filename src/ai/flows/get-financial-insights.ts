'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating financial insights based on a list of transactions.
 * 
 * - getFinancialInsights - A function that analyzes transactions and provides a summary and actionable tips.
 * - GetFinancialInsightsInput - The input type for the getFinancialInsights function.
 * - GetFinancialInsightsOutput - The return type for the getFinancialInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { Transaction } from '@/lib/types';

const TransactionSchema = z.object({
  id: z.string(),
  amount: z.number(),
  description: z.string(),
  category: z.string(),
  type: z.enum(['income', 'expense']),
  date: z.string(),
});

const GetFinancialInsightsInputSchema = z.array(TransactionSchema);

const TipSchema = z.object({
  title: z.string().describe('A short, catchy title for the financial tip.'),
  description: z.string().describe('A detailed, actionable description of the financial tip.'),
});

const GetFinancialInsightsOutputSchema = z.object({
  summary: z.string().describe('A brief, high-level summary of the user\'s spending habits based on the transactions provided.'),
  tips: z.array(TipSchema).describe('A list of personalized and actionable financial tips.'),
});

export type GetFinancialInsightsInput = z.infer<typeof GetFinancialInsightsInputSchema>;
export type GetFinancialInsightsOutput = z.infer<typeof GetFinancialInsightsOutputSchema>;

export async function getFinancialInsightsFlow(
  input: GetFinancialInsightsInput
): Promise<GetFinancialInsightsOutput> {
  return getFinancialInsightsGenkitFlow(input);
}


const prompt = ai.definePrompt({
    name: 'financialInsightsPrompt',
    input: { schema: GetFinancialInsightsInputSchema },
    output: { schema: GetFinancialInsightsOutputSchema },
    prompt: `You are a friendly and encouraging financial advisor. Your goal is to analyze a user's transaction history and provide a non-judgmental summary of their spending, along with 2-3 actionable, personalized tips to help them improve their financial health.

Analyze the following JSON array of transactions:
{{{json input}}}

{{#if input}}
Based on this data, provide:
1.  A brief, high-level summary of the user's spending habits.
2.  A list of 2 to 3 actionable and personalized financial tips. For each tip, provide a short title and a clear description of the action the user can take.
{{else}}
Your summary should state that there is no transaction history to analyze and that you cannot provide personalized tips without data.
Instead, provide two general, universally helpful financial tips that someone can do without any transaction data. For example, starting an emergency fund or tracking spending for a month.
{{/if}}

Keep the tone positive and empowering. Focus on opportunities for improvement rather than criticizing past behavior.
`,
});

const getFinancialInsightsGenkitFlow = ai.defineFlow(
  {
    name: 'getFinancialInsightsFlow',
    inputSchema: GetFinancialInsightsInputSchema,
    outputSchema: GetFinancialInsightsOutputSchema,
  },
  async (transactions) => {
    const { output } = await prompt(transactions);
    return output!;
  }
);
