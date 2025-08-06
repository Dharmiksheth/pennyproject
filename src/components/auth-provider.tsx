'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { SimpleAuthContext, useSimpleAuth } from '@/hooks/use-simple-auth';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const auth = useSimpleAuth();
  return <SimpleAuthContext.Provider value={auth}>{children}</SimpleAuthContext.Provider>;
}

export function useAuthGuard({ requireAuth = true } = {}) {
  const authContext = React.useContext(SimpleAuthContext);

  if (!authContext) {
    throw new Error('useAuthGuard must be used within an AuthProvider');
  }

  const { isAuthenticated, isLoading } = authContext;
  const router = useRouter();
  const pathname = usePathname();

  const [canRender, setCanRender] = React.useState(false);

  React.useEffect(() => {
    if (isLoading) return;

    const isLoginPage = pathname === '/login';

    if (requireAuth) {
      if (isAuthenticated) {
        setCanRender(true);
      } else {
        router.replace('/login');
        setCanRender(false);
      }
    } else { // This is for the login page itself
      if (isAuthenticated) {
        router.replace('/');
        setCanRender(false);
      } else {
        setCanRender(true);
      }
    }

  }, [isAuthenticated, isLoading, pathname, router, requireAuth]);
  
  return canRender;
}
