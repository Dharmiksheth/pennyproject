'use client';

import * as React from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import { type Transaction, type Budget, type RecurringTransaction } from '@/lib/types';
import Header from '@/components/dashboard/header';
import SummaryCard from '@/components/dashboard/summary-card';
import BudgetGoals from '@/components/dashboard/budget-goals';
import SpendingChart from '@/components/dashboard/spending-chart';
import RecentTransactions from '@/components/dashboard/recent-transactions';
import FinancialInsights from '@/components/dashboard/financial-insights';
import { Wallet, TrendingUp, TrendingDown } from 'lucide-react';
import RecurringTransactions from '@/components/dashboard/recurring-transactions';
import { useToast } from '@/hooks/use-toast';
import { add, isPast } from 'date-fns';

const initialTransactions: Transaction[] = [
  { id: '1', amount: 5000, description: 'Monthly Salary', category: 'salary', type: 'income', date: new Date(new Date().setDate(1)).toISOString() },
  { id: '2', amount: 1200, description: 'Apartment Rent', category: 'rent', type: 'expense', date: new Date(new Date().setDate(2)).toISOString() },
  { id: '3', amount: 75.5, description: 'Weekly Groceries', category: 'groceries', type: 'expense', date: new Date(new Date().setDate(3)).toISOString() },
  { id: '4', amount: 50, description: 'Electricity Bill', category: 'utilities', type: 'expense', date: new Date(new Date().setDate(5)).toISOString() },
  { id: '5', amount: 45, description: 'Movie Tickets', category: 'entertainment', type: 'expense', date: new Date(new Date().setDate(7)).toISOString() },
];

const initialBudgets: Budget[] = [
  { category: 'groceries', amount: 400 },
  { category: 'rent', amount: 1200 },
  { category: 'utilities', amount: 150 },
  { category: 'entertainment', amount: 200 },
  { category: 'travel', amount: 500 },
  { category: 'other', amount: 100 },
];

const initialRecurringTransactions: RecurringTransaction[] = [
  { id: 'rec-1', amount: 25, description: 'Gym Membership', category: 'utilities', type: 'expense', frequency: 'monthly', startDate: new Date(new Date().setDate(10)).toISOString(), nextDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 10).toISOString() },
];

export default function DashboardPage() {
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', initialTransactions);
  const [budgets, setBudgets] = useLocalStorage<Budget[]>('budgets', initialBudgets);
  const [recurringTransactions, setRecurringTransactions] = useLocalStorage<RecurringTransaction[]>('recurring-transactions', initialRecurringTransactions);
  const [isMounted, setIsMounted] = React.useState(false);
  const { toast } = useToast();

  const calculateNextDate = (startDate: Date, frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'): Date => {
    let nextDate = new Date(startDate);
    const now = new Date();
    
    // If the start date is in the future, the first next date is the start date
    if (nextDate > now) return nextDate;

    // Otherwise, calculate the next date from the start date until it's in the future
    while (nextDate <= now) {
      switch (frequency) {
        case 'daily': nextDate = add(nextDate, { days: 1 }); break;
        case 'weekly': nextDate = add(nextDate, { weeks: 1 }); break;
        case 'monthly': nextDate = add(nextDate, { months: 1 }); break;
        case 'yearly': nextDate = add(nextDate, { years: 1 }); break;
      }
    }
    return nextDate;
  };

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  React.useEffect(() => {
    if (!isMounted) return;

    // Process recurring transactions
    const updatedRecurring = [...recurringTransactions];
    const newTransactions: Transaction[] = [];
    let transactionsAdded = false;

    updatedRecurring.forEach((rt) => {
      let nextDate = new Date(rt.nextDate);
      const today = new Date();
      
      while (isPast(nextDate) || nextDate.toDateString() === today.toDateString()) {
        if (!rt.endDate || new Date(rt.endDate) >= nextDate) {
          newTransactions.push({
            id: `txn-${crypto.randomUUID()}`,
            amount: rt.amount,
            description: rt.description,
            category: rt.category,
            type: rt.type,
            date: nextDate.toISOString(),
          });
          transactionsAdded = true;
        } else {
          // If end date is passed, stop processing this recurring transaction
          break;
        }

        switch (rt.frequency) {
          case 'daily': nextDate = add(nextDate, { days: 1 }); break;
          case 'weekly': nextDate = add(nextDate, { weeks: 1 }); break;
          case 'monthly': nextDate = add(nextDate, { months: 1 }); break;
          case 'yearly': nextDate = add(nextDate, { years: 1 }); break;
        }
        rt.nextDate = nextDate.toISOString();
      }
    });

    if (newTransactions.length > 0) {
      setTransactions(prev => [...newTransactions, ...prev].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      setRecurringTransactions(updatedRecurring);
      toast({
        title: 'Recurring Transactions Processed',
        description: `${newTransactions.length} transaction(s) were automatically added.`,
      });
    }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMounted]);

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction = { ...transaction, id: crypto.randomUUID() };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const updateTransaction = (updatedTransaction: Transaction) => {
    setTransactions(prev => prev.map(t => t.id === updatedTransaction.id ? updatedTransaction : t));
  };
  
  const updateBudgets = (updatedBudgets: Budget[]) => {
    setBudgets(updatedBudgets);
  }

  const addRecurringTransaction = (transaction: Omit<RecurringTransaction, 'id' | 'nextDate'>) => {
    const nextDate = calculateNextDate(new Date(transaction.startDate), transaction.frequency);
    const newTransaction = { ...transaction, id: `rec-${crypto.randomUUID()}`, nextDate: nextDate.toISOString() };
    setRecurringTransactions(prev => [newTransaction, ...prev]);
  };

  const updateRecurringTransaction = (updatedTransaction: RecurringTransaction) => {
    const nextDate = calculateNextDate(new Date(updatedTransaction.startDate), updatedTransaction.frequency);
    const finalTransaction = { ...updatedTransaction, nextDate: nextDate.toISOString() };
    setRecurringTransactions(prev => prev.map(t => t.id === finalTransaction.id ? finalTransaction : t));
  };

  const deleteRecurringTransaction = (id: string) => {
    setRecurringTransactions(prev => prev.filter(t => t.id !== id));
  };

  const { income, expenses, balance } = React.useMemo(() => {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    return { income, expenses, balance: income - expenses };
  }, [transactions]);
  
  if (!isMounted) {
    return null; 
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header addTransaction={addTransaction} />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SummaryCard title="Total Income" amount={income} icon={TrendingUp} />
          <SummaryCard title="Total Expenses" amount={expenses} icon={TrendingDown} />
          <SummaryCard title="Balance" amount={balance} icon={Wallet} />
        </div>
        <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <SpendingChart transactions={transactions} />
          </div>
          <div className="flex flex-col gap-4 md:gap-8">
            <BudgetGoals transactions={transactions} budgets={budgets} onUpdateBudgets={updateBudgets} />
            <FinancialInsights transactions={transactions} />
          </div>
        </div>
        <div className="grid gap-4 md:gap-8 lg:grid-cols-2">
          <RecentTransactions 
            transactions={transactions} 
            deleteTransaction={deleteTransaction}
            updateTransaction={updateTransaction}
          />
          <RecurringTransactions 
            recurringTransactions={recurringTransactions}
            addRecurringTransaction={addRecurringTransaction}
            updateRecurringTransaction={updateRecurringTransaction}
            deleteRecurringTransaction={deleteRecurringTransaction}
          />
        </div>
      </main>
    </div>
  );
}
