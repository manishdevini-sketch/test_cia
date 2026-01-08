'use client';

import { Dispatch, SetStateAction, createContext, useContext, useState, useMemo } from 'react';

type NavigationBlockerContextType = {
  isBlocked: boolean;
  setBlocked: Dispatch<SetStateAction<boolean>>;
};
const NavigationBlockerContext = createContext<NavigationBlockerContextType | undefined>(undefined);

// This context is used to block auto-navigation while a modal is open
export function NavigationBlockerProvider({ children }: { children: React.ReactNode }) {
  const [isBlocked, setBlocked] = useState(false);

  const contextValue: NavigationBlockerContextType = useMemo(
    () => ({
      isBlocked,
      setBlocked,
    }),
    [isBlocked]
  );

  return (
    <NavigationBlockerContext.Provider value={contextValue}>
      {children}
    </NavigationBlockerContext.Provider>
  );
}

export function useIsBlocked() {
  const context = useContext(NavigationBlockerContext);
  if (!context) {
    throw new Error('useIsBlocked must be used within a NavigationBlockerProvider');
  }

  return context.isBlocked;
}

export function useNavigationBlockerContext() {
  const context = useContext(NavigationBlockerContext);
  if (!context) {
    throw new Error('useNavigationBlockerContext must be used within a NavigationBlockerProvider');
  }

  return context;
}
