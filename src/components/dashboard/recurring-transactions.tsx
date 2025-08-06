'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { MoreHorizontal, Trash2, Pencil, PlusCircle, Repeat } from 'lucide-react';
import { format } from 'date-fns';
import { type RecurringTransaction } from '@/lib/types';
import { getCategoryIcon } from '@/lib/constants';
import { useToast } from '@/hooks/use-toast';
import RecurringTransactionDialog from './recurring-transaction-dialog';

type RecurringTransactionsProps = {
  recurringTransactions: RecurringTransaction[];
  addRecurringTransaction: (transaction: Omit<RecurringTransaction, 'id' | 'nextDate'>) => void;
  updateRecurringTransaction: (transaction: RecurringTransaction) => void;
  deleteRecurringTransaction: (id: string) => void;
};

export default function RecurringTransactions({ 
  recurringTransactions, 
  addRecurringTransaction,
  updateRecurringTransaction, 
  deleteRecurringTransaction 
}: RecurringTransactionsProps) {
  const [isAlertOpen, setIsAlertOpen] = React.useState(false);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [selectedTransaction, setSelectedTransaction] = React.useState<RecurringTransaction | null>(null);
  const { toast } = useToast();

  const handleDeleteClick = (transaction: RecurringTransaction) => {
    setSelectedTransaction(transaction);
    setIsAlertOpen(true);
  };

  const handleEditClick = (transaction: RecurringTransaction) => {
    setSelectedTransaction(transaction);
    setIsDialogOpen(true);
  };

  const handleAddClick = () => {
    setSelectedTransaction(null);
    setIsDialogOpen(true);
  };
  
  const confirmDelete = () => {
    if (selectedTransaction) {
      deleteRecurringTransaction(selectedTransaction.id);
      toast({
        title: 'Recurring Transaction Deleted',
        description: `Successfully deleted transaction: ${selectedTransaction.description}.`,
      });
      setIsAlertOpen(false);
      setSelectedTransaction(null);
    }
  };
  
  const handleSave = (data: Omit<RecurringTransaction, 'id' | 'nextDate'> | RecurringTransaction) => {
    if ('id' in data) {
      updateRecurringTransaction(data);
    } else {
      addRecurringTransaction(data);
    }
  };

  const sortedRecurringTransactions = React.useMemo(() => {
    return [...recurringTransactions].sort((a, b) => new Date(a.nextDate).getTime() - new Date(b.nextDate).getTime());
  }, [recurringTransactions]);

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
                <CardTitle>Recurring Transactions</CardTitle>
                <CardDescription>Manage your automated income and expenses.</CardDescription>
            </div>
            <Button asChild size="sm" variant="outline" className="ml-auto gap-1" onClick={handleAddClick}>
                <a>
                <PlusCircle className="h-4 w-4" />
                Add New
                </a>
            </Button>
        </CardHeader>
        <CardContent>
          <div className="max-h-[400px] overflow-y-auto">
            <Table>
                <TableHeader className="sticky top-0 bg-background">
                <TableRow>
                    <TableHead>Description</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Next Date</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead><span className="sr-only">Actions</span></TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {sortedRecurringTransactions.length > 0 ? (
                  sortedRecurringTransactions.map(transaction => {
                    const Icon = getCategoryIcon(transaction.category);
                    return (
                    <TableRow key={transaction.id}>
                        <TableCell className="font-medium">{transaction.description}</TableCell>
                        <TableCell>
                        <Badge variant="outline" className="flex items-center gap-2 w-fit">
                            <Icon className="h-4 w-4" />
                            {transaction.category}
                        </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                             <Repeat className="h-3 w-3 text-muted-foreground" />
                             {format(new Date(transaction.nextDate), 'MMM d, yyyy')}
                          </div>
                        </TableCell>
                        <TableCell className={`text-right font-bold ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                        {transaction.type === 'income' ? '+' : '-'}
                        ₹{transaction.amount.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                            <Button aria-haspopup="true" size="icon" variant="ghost">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Toggle menu</span>
                            </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEditClick(transaction)}><Pencil className="mr-2 h-4 w-4"/>Edit</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDeleteClick(transaction)} className="text-red-500 focus:text-red-500"><Trash2 className="mr-2 h-4 w-4"/>Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        </TableCell>
                    </TableRow>
                    );
                })
                ) : (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center h-24">No recurring transactions found.</TableCell>
                    </TableRow>
                )}
                </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      
      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the recurring transaction template.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <RecurringTransactionDialog
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        onSave={handleSave}
        transactionToEdit={selectedTransaction}
      />
    </>
  );
}
