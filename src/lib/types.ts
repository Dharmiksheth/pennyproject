import type { LucideIcon } from 'lucide-react';

export type Transaction = {
  id: string;
  amount: number;
  description: string;
  category: string;
  type: 'income' | 'expense';
  date: string; // ISO string
};

export type RecurringTransaction = {
  id: string;
  amount: number;
  description: string;
  category: string;
  type: 'income' | 'expense';
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: string; // ISO string
  endDate?: string; // ISO string
  nextDate: string; // ISO string
}

export type Category = {
  value: string;
  label: string;
  icon: LucideIcon;
};

export type Budget = {
  category: string;
  amount: number;
};

export type FinancialInsights = {
    summary: string;
    tips: {
        title: string;
        description: string;
    }[];
};
