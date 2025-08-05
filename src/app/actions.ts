'use server';

import { suggestTransactionCategory } from '@/ai/flows/suggest-transaction-category';
import { z } from 'zod';
import { findCategory } from '@/lib/constants';

const inputSchema = z.object({
  description: z.string().min(3, 'Description is too short.'),
});

type SuggestionResult = {
  success: true;
  category: string;
  reason: string;
} | {
  success: false;
  error: string;
}

export async function getCategorySuggestion(
  data: unknown
): Promise<SuggestionResult> {
  const parsed = inputSchema.safeParse(data);

  if (!parsed.success) {
    return { success: false, error: 'Invalid input.' };
  }

  try {
    const result = await suggestTransactionCategory({
      transactionDescription: parsed.data.description,
    });
    
    // Check if the suggested category is one of our predefined categories
    const matchedCategory = findCategory(result.category);

    return {
      success: true,
      category: matchedCategory ? matchedCategory.value : 'other',
      reason: result.reason,
    };
  } catch (error) {
    console.error('Error getting category suggestion:', error);
    return { success: false, error: 'Failed to get suggestion from AI.' };
  }
}
