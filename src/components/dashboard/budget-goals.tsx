'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { type Transaction, type Budget } from '@/lib/types';
import { CATEGORIES, getCategoryIcon } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Pencil } from 'lucide-react';

type BudgetGoalsProps = {
  transactions: Transaction[];
  budgets: Budget[];
  onUpdateBudgets: (budgets: Budget[]) => void;
};

export default function BudgetGoals({ transactions, budgets, onUpdateBudgets }: BudgetGoalsProps) {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editableBudgets, setEditableBudgets] = React.useState(budgets);
  const { toast } = useToast();

  React.useEffect(() => {
    setEditableBudgets(budgets);
  }, [budgets]);
  
  const handleBudgetChange = (category: string, amount: string) => {
    const newAmount = parseFloat(amount) || 0;
    setEditableBudgets(currentBudgets => {
      const existing = currentBudgets.find(b => b.category === category);
      if (existing) {
        return currentBudgets.map(b => b.category === category ? { ...b, amount: newAmount } : b);
      }
      return [...currentBudgets, { category, amount: newAmount }];
    });
  };

  const handleSaveChanges = () => {
    onUpdateBudgets(editableBudgets);
    setIsModalOpen(false);
    toast({
      title: 'Budgets Updated',
      description: 'Your budget goals have been saved.',
    });
  };

  const spendingByCategory = React.useMemo(() => {
    const spending = new Map<string, number>();
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        spending.set(t.category, (spending.get(t.category) || 0) + t.amount);
      });
    return spending;
  }, [transactions]);

  const expenseCategories = CATEGORIES.filter(c => c.value !== 'salary');

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center">
          <div className="grid gap-2">
            <CardTitle>Budget Goals</CardTitle>
            <CardDescription>Track your spending against your monthly goals.</CardDescription>
          </div>
          <Button asChild size="sm" variant="outline" className="ml-auto gap-1" onClick={() => setIsModalOpen(true)}>
            <a href="#">
              Edit Budgets
              <Pencil className="h-4 w-4" />
            </a>
          </Button>
        </CardHeader>
        <CardContent className="grid gap-4">
          {expenseCategories.map(category => {
            const budget = budgets.find(b => b.category === category.value) || { category: category.value, amount: 0 };
            const spent = spendingByCategory.get(category.value) || 0;
            const progress = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
            const Icon = getCategoryIcon(category.value);

            return (
              <div key={category.value} className="flex items-center">
                <Icon className="h-6 w-6 mr-4 text-muted-foreground" />
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between text-sm font-medium">
                    <span>{category.label}</span>
                    <span>
                      ₹{spent.toFixed(2)} / ₹{budget.amount.toFixed(2)}
                    </span>
                  </div>
                  <Progress value={progress} aria-label={`${category.label} budget progress`} />
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Budgets</DialogTitle>
            <DialogDescription>Set your monthly spending goals for each category.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
            {expenseCategories.map(category => (
              <div key={category.value} className="grid grid-cols-3 items-center gap-4">
                <Label htmlFor={`budget-${category.value}`} className="text-right">
                  {category.label}
                </Label>
                <Input
                  id={`budget-${category.value}`}
                  type="number"
                  defaultValue={editableBudgets.find(b => b.category === category.value)?.amount || 0}
                  onChange={(e) => handleBudgetChange(category.value, e.target.value)}
                  className="col-span-2"
                />
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveChanges} className="bg-accent hover:bg-accent/90">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
