'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { SimpleAuthContext, useSimpleAuth } from '@/hooks/use-simple-auth';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const auth = useSimpleAuth();
  return <SimpleAuthContext.Provider value={auth}>{children}</SimpleAuthContext.Provider>;
}

export function useAuthGuard() {
  const { isAuthenticated, isLoading } = useSimpleAuth();
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    if (isLoading) return; // Wait for the auth state to be determined

    if (!isAuthenticated && pathname !== '/login') {
      router.replace('/login');
    }
    
    if (isAuthenticated && pathname === '/login') {
      router.replace('/');
    }
  }, [isAuthenticated, isLoading, pathname, router]);
  
  // Return a boolean indicating if the content should be rendered
  return isAuthenticated;
}

