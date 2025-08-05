'use server';

import { suggestTransactionCategory } from '@/ai/flows/suggest-transaction-category';
import { getFinancialInsightsFlow } from '@/ai/flows/get-financial-insights';
import { z } from 'zod';
import { findCategory } from '@/lib/constants';
import type { Transaction, FinancialInsights } from '@/lib/types';


// Suggest Category Action
const suggestCategorySchema = z.object({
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
  const parsed = suggestCategorySchema.safeParse(data);

  if (!parsed.success) {
    return { success: false, error: 'Invalid input.' };
  }

  try {
    const result = await suggestTransactionCategory({
      transactionDescription: parsed.data.description,
    });
    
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

// Get Financial Insights Action
const getInsightsSchema = z.array(z.any()); // Basic validation, more specific schema is in the flow

type InsightsResult = {
  success: true;
  insights: FinancialInsights;
} | {
  success: false;
  error: string;
};

export async function getFinancialInsights(
  transactions: Transaction[]
): Promise<InsightsResult> {
  const parsed = getInsightsSchema.safeParse(transactions);

  if (!parsed.success) {
    return { success: false, error: 'Invalid transaction data.' };
  }

  try {
    const result = await getFinancialInsightsFlow(transactions);
    return {
      success: true,
      insights: result,
    };
  } catch (error) {
    console.error('Error getting financial insights:', error);
    return { success: false, error: 'Failed to get insights from AI.' };
  }
}
