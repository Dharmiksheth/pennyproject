'use client';

import { useAuth } from '@/hooks/use-auth';
import { usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  const isAuthPage = pathname === '/login';

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user && !isAuthPage) {
    // Already handled by redirect in useAuth hook, but this prevents flashing content
    return null; 
  }
  
  if (user && isAuthPage) {
     // Already handled by redirect in useAuth hook
    return null;
  }

  return <>{children}</>;
};

export default AuthProvider;
