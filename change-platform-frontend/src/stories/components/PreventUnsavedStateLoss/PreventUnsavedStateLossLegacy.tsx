'use client';

import { Router, useRouter } from 'next/router';
import { ReactNode, useEffect } from 'react';

export interface PreventUnsavedStateLossLegacyProps {
  isDirty: boolean;
  children: ReactNode;
}

export const PreventUnsavedStateLossLegacy = ({
  isDirty,
  children,
}: PreventUnsavedStateLossLegacyProps) => {
  const router = useRouter();

  const handleBeforeUnload = (e: BeforeUnloadEvent) => {
    if (isDirty) {
      e.preventDefault();
      e.returnValue = 'Warning: Trying to leave with unsaved changes.';
    }
  };

  // useeffect to handle unsaved changes for app router clicks
  useEffect(() => {
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isDirty]);

  // useeffect to handle unsaved changes for pages router clicks
  // TODO remove this, once all pages are on the app router
  useEffect(() => {
    const handleRouteChange = (url) => {
      if (isDirty && !window.confirm('Leave site?\n\nChanges that you made may not be saved.')) {
        Router.events.emit('routeChangeError');
        throw 'Abort route change';
      }
    };
    router.events.on('routeChangeStart', handleRouteChange);
    return () => {
      router.events.off('routeChangeStart', handleRouteChange);
    };
  }, [isDirty]);

  return <>{children}</>;
};
