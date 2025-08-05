'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting a spending category based on a transaction description.
 *
 * @fileOverview
 * - suggestTransactionCategory - A function that suggests a transaction category based on the description.
 * - SuggestTransactionCategoryInput - The input type for the suggestTransactionCategory function.
 * - SuggestTransactionCategoryOutput - The return type for the suggestTransactionCategory function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestTransactionCategoryInputSchema = z.object({
  transactionDescription: z
    .string()
    .describe('The description of the transaction.'),
});
export type SuggestTransactionCategoryInput = z.infer<
  typeof SuggestTransactionCategoryInputSchema
>;

const SuggestTransactionCategoryOutputSchema = z.object({
  category: z
    .string()
    .describe(
      'The suggested spending category for the transaction.  Examples include: Groceries, Utilities, Entertainment, Travel, etc.'
    ),
  reason: z
    .string()
    .describe(
      'A brief explanation of why this category was suggested, based on the transaction description.'
    ),
});
export type SuggestTransactionCategoryOutput = z.infer<
  typeof SuggestTransactionCategoryOutputSchema
>;

export async function suggestTransactionCategory(
  input: SuggestTransactionCategoryInput
): Promise<SuggestTransactionCategoryOutput> {
  return suggestTransactionCategoryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestTransactionCategoryPrompt',
  input: {schema: SuggestTransactionCategoryInputSchema},
  output: {schema: SuggestTransactionCategoryOutputSchema},
  prompt: `You are a personal finance expert. Your task is to suggest a relevant spending category for a given transaction description.

Transaction Description: {{{transactionDescription}}}

Based on the transaction description, suggest a spending category and briefly explain your reasoning.

Please output a JSON object with the following format:
{
  "category": "Suggested Spending Category",
  "reason": "Explanation of why this category was suggested"
}`,
});

const suggestTransactionCategoryFlow = ai.defineFlow(
  {
    name: 'suggestTransactionCategoryFlow',
    inputSchema: SuggestTransactionCategoryInputSchema,
    outputSchema: SuggestTransactionCategoryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
