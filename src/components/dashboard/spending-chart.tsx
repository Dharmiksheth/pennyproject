'use client';

import * as React from 'react';
import Link from 'next/link';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { type Transaction } from '@/lib/types';
import { CATEGORIES } from '@/lib/constants';
import { Button } from '../ui/button';
import { ArrowRight } from 'lucide-react';

type SpendingChartProps = {
  transactions: Transaction[];
};

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-background p-2 shadow-sm">
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col">
              <span className="text-[0.70rem] uppercase text-muted-foreground">
                Category
              </span>
              <span className="font-bold text-muted-foreground">
                {payload[0].name}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[0.70rem] uppercase text-muted-foreground">
                Amount
              </span>
              <span className="font-bold">
                 ${payload[0].value.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      );
    }
  
    return null;
  };

export default function SpendingChart({ transactions }: SpendingChartProps) {
  const data = React.useMemo(() => {
    const spendingByCategory = new Map<string, number>();
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        spendingByCategory.set(t.category, (spendingByCategory.get(t.category) || 0) + t.amount);
      });

    return Array.from(spendingByCategory.entries()).map(([name, value]) => ({
      name: CATEGORIES.find(c => c.value === name)?.label || name,
      value,
    })).sort((a, b) => b.value - a.value);
  }, [transactions]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending by Category</CardTitle>
        <CardDescription>A breakdown of your expenses this month.</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
                nameKey="name"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex h-[350px] items-center justify-center text-muted-foreground">
            No expense data to display.
          </div>
        )}
      </CardContent>
       <CardFooter className="flex justify-end">
        <Button asChild size="sm" variant="outline">
          <Link href="/reports">
            View Reports
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
