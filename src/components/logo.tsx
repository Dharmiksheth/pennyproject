import { Wallet } from 'lucide-react';

export default function Logo() {
  return (
    <div className="flex items-center gap-2">
      <Wallet className="h-6 w-6 text-primary" />
      <span className="text-xl font-bold tracking-tight">PennyWise</span>
    </div>
  );
}
