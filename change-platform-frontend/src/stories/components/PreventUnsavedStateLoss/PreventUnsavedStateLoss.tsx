'use client';

import { ReactNode, useEffect } from 'react';

export interface PreventUnsavedStateLossProps {
  isDirty: boolean;
  children: ReactNode;
}

// this component is for app router pages only
export const PreventUnsavedStateLoss = ({ isDirty, children }: PreventUnsavedStateLossProps) => {
  const handleBeforeUnload = (e: BeforeUnloadEvent) => {
    if (isDirty) {
      e.preventDefault();
      e.returnValue = 'Warning: Trying to leave with unsaved changes.';
    }
  };

  // useeffect to handle unsaved changes for app router clicks
  useEffect(() => {
    // Open reload site popup only when there are detected changes.
    if (isDirty) {
      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => {
        window.removeEventListener('beforeunload', handleBeforeUnload);
      };
    }
    return () => {};
  }, [isDirty]);

  return <>{children}</>;
};
