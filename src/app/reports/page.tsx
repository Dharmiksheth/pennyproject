'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft, BarChart2 } from 'lucide-react';

import useLocalStorage from '@/hooks/use-local-storage';
import { type Transaction } from '@/lib/types';
import Header from '@/components/dashboard/header';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';

export default function ReportsPage() {
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', []);

  // Dummy addTransaction to satisfy Header component props. 
  // The actual transaction management is on the main page.
  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction = { ...transaction, id: crypto.randomUUID() };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header addTransaction={addTransaction} />
      <main className="flex-1 p-4 md:p-8">
        <div className="flex items-center gap-4 mb-8">
            <Button asChild variant="outline" size="sm" className="h-7 gap-1 text-sm">
                <Link href="/">
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Dashboard</span>
                </Link>
            </Button>
        </div>
        <div className="flex items-center mb-4">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <BarChart2 className="h-6 w-6" />
            Financial Reports
          </h1>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Coming Soon</CardTitle>
                <CardDescription>Detailed reports and filtering options will be available here.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-center text-muted-foreground py-16">
                    <p>This section is under construction.</p>
                </div>
            </CardContent>
        </Card>
      </main>
    </div>
  );
}
