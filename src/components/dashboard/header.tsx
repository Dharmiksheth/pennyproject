'use client';

import * as React from 'react';
import { LogOut, PlusCircle } from 'lucide-react';
import Logo from '@/components/logo';
import { Button } from '@/components/ui/button';
import TransactionDialog from './transaction-dialog';
import type { Transaction } from '@/lib/types';
import { useSimpleAuth } from '@/hooks/use-simple-auth';

type HeaderProps = {
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
};

export default function Header({ addTransaction }: HeaderProps) {
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const { logout } = useSimpleAuth();

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
        <Logo />
        <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
          <div className="ml-auto flex items-center gap-2">
            <Button onClick={() => setIsDialogOpen(true)} className="gap-1 bg-accent hover:bg-accent/90">
              <PlusCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Add Transaction</span>
            </Button>
            <Button onClick={logout} variant="outline" size="sm">
              <LogOut className="h-4 w-4 mr-1 hidden sm:inline-block" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>
      <TransactionDialog
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        onSave={addTransaction}
      />
    </>
  );
}
