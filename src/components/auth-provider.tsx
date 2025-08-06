'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { SimpleAuthContext, useSimpleAuth } from '@/hooks/use-simple-auth';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const auth = useSimpleAuth();
  return <SimpleAuthContext.Provider value={auth}>{children}</SimpleAuthContext.Provider>;
}

export function useAuthGuard() {
  const authContext = React.useContext(SimpleAuthContext);

  if (!authContext) {
    throw new Error('useAuthGuard must be used within an AuthProvider');
  }

  const { isAuthenticated, isLoading } = authContext;
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    if (isLoading) return; // Wait for the auth state to be determined

    const isLoginPage = pathname === '/login';

    if (!isAuthenticated && !isLoginPage) {
      router.replace('/login');
    }
    
    if (isAuthenticated && isLoginPage) {
      router.replace('/');
    }
  }, [isAuthenticated, isLoading, pathname, router]);
  
  // Return a boolean indicating if the content should be rendered
  return isAuthenticated && pathname !== '/login';
}
