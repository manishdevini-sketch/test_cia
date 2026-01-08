'use client';

import { useEffect, useRef } from 'react';

type Handler = (event: PopStateEvent) => void;

type UseBackButtonNavigationProps = {
  enabled: boolean;
  isBlocked: boolean;
  handler: Handler;
};

// this hook provides a way to handle back button navigation in a React application
// by customizing the behavior when the back button is pressed.
// Reference: https://github.com/vercel/next.js/discussions/41934#discussioncomment-9349122
const useBackButtonNavigation = ({
  enabled = true,
  isBlocked,
  handler,
}: UseBackButtonNavigationProps) => {
  const handlerRef = useRef<Handler>(handler);

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    if (enabled && isBlocked) {
      window.history.pushState(null, '', '');

      const listener = (event: PopStateEvent) => {
        handlerRef.current(event);
        window.history.pushState(null, '', window.location.href);
      };

      window.addEventListener('popstate', listener);
      return () => {
        window.removeEventListener('popstate', listener);
      };
    }

    return () => {};
  }, [enabled, isBlocked]);

  return null;
};

export default useBackButtonNavigation;
