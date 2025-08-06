'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft, BarChart2, Calendar as CalendarIcon, Filter, Loader2 } from 'lucide-react';
import { DateRange } from 'react-day-picker';
import { format, startOfMonth } from 'date-fns';

import useLocalStorage from '@/hooks/use-local-storage';
import { type Transaction } from '@/lib/types';
import Header from '@/components/dashboard/header';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { getCategoryIcon, findCategory } from '@/lib/constants';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuthGuard } from '@/components/auth-provider';


function ReportsContent() {
  const [transactions] = useLocalStorage<Transaction[]>('transactions', []);
  const [date, setDate] = React.useState<DateRange | undefined>({
    from: startOfMonth(new Date()),
    to: new Date(),
  });
  const [typeFilter, setTypeFilter] = React.useState<'all' | 'income' | 'expense'>('all');

  const filteredTransactions = React.useMemo(() => {
    return transactions.filter(t => {
      const transactionDate = new Date(t.date);
      const isDateInRange = date?.from && date?.to ? 
        transactionDate >= date.from && transactionDate <= date.to : true;
      const isTypeMatch = typeFilter === 'all' || t.type === typeFilter;
      return isDateInRange && isTypeMatch;
    });
  }, [transactions, date, typeFilter]);

  const { totalIncome, totalExpenses, netChange } = React.useMemo(() => {
    const income = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    return { totalIncome: income, totalExpenses: expenses, netChange: income - expenses };
  }, [filteredTransactions]);

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    // This is a no-op on the reports page, but the header requires it.
    // A more advanced implementation might use a global state manager.
    console.log('Adding transaction from reports page (not implemented):', transaction);
  };

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header addTransaction={addTransaction} />
      <main className="flex-1 p-4 md:p-8">
        <div className="flex items-center gap-4 mb-6">
            <Button asChild variant="outline" size="sm" className="h-8 gap-1 text-sm">
                <Link href="/">
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Dashboard</span>
                </Link>
            </Button>
        </div>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 mb-4 md:mb-0">
            <BarChart2 className="h-6 w-6" />
            Financial Reports
          </h1>
          <div className="flex flex-col sm:flex-row items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="date"
                    variant={"outline"}
                    className={cn(
                      "w-full sm:w-[300px] justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date?.from ? (
                      date.to ? (
                        <>
                          {format(date.from, "LLL dd, y")} -{" "}
                          {format(date.to, "LLL dd, y")}
                        </>
                      ) : (
                        format(date.from, "LLL dd, y")
                      )
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={date?.from}
                    selected={date}
                    onSelect={setDate}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>
              <Select value={typeFilter} onValueChange={(value) => setTypeFilter(value as any)}>
                <SelectTrigger className="w-full sm:w-[180px]">
                    <Filter className="mr-2 h-4 w-4" />
                    <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="income">Income</SelectItem>
                    <SelectItem value="expense">Expense</SelectItem>
                </SelectContent>
              </Select>
          </div>
        </div>
        
        <div className="grid gap-4 md:grid-cols-3 mb-8">
            <Card>
                <CardHeader>
                    <CardTitle className="text-sm font-medium">Total Income</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-green-600">+₹{totalIncome.toFixed(2)}</div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-red-600">-₹{totalExpenses.toFixed(2)}</div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="text-sm font-medium">Net Change</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className={`text-2xl font-bold ${netChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {netChange >= 0 ? '+' : ''}₹{netChange.toFixed(2)}
                    </div>
                </CardContent>
            </Card>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>Transaction Details</CardTitle>
                <CardDescription>A detailed list of all transactions in the selected period.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="max-h-[500px] overflow-y-auto">
                    <Table>
                        <TableHeader className="sticky top-0 bg-background">
                            <TableRow>
                            <TableHead>Description</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredTransactions.length > 0 ? (
                                filteredTransactions.map(transaction => {
                                    const category = findCategory(transaction.category);
                                    const Icon = category ? category.icon : getCategoryIcon('other');
                                    return (
                                    <TableRow key={transaction.id}>
                                        <TableCell className="font-medium">{transaction.description}</TableCell>
                                        <TableCell>
                                        <Badge variant="outline" className="flex items-center gap-2 w-fit">
                                            <Icon className="h-4 w-4" />
                                            {category ? category.label : transaction.category}
                                        </Badge>
                                        </TableCell>
                                        <TableCell>{format(new Date(transaction.date), 'MMM d, yyyy')}</TableCell>
                                        <TableCell className={`text-right font-bold ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                        {transaction.type === 'income' ? '+' : '-'}
                                        ₹{transaction.amount.toFixed(2)}
                                        </TableCell>
                                    </TableRow>
                                    );
                                })
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24">No transactions found for the selected criteria.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default function ReportsPage() {
    const shouldRender = useAuthGuard();

    if (!shouldRender) {
        return (
            <div className="flex min-h-screen w-full flex-col items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return <ReportsContent />;
}
