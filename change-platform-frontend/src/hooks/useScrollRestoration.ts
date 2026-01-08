// react
import { useEffect, useRef } from 'react';

// next
import { useRouter } from 'next/navigation';

const useScrollRestoration = () => {
  const router = useRouter();
  const scrollPositionRef = useRef<number | null>(null);

  const saveScrollPosition = () => {
    scrollPositionRef.current = window.scrollY;
  };

  useEffect(() => {
    const handlePopState = () => {
      // Delay scroll restoration to ensure it's not overridden by navigation
      setTimeout(() => {
        if (scrollPositionRef.current !== null) {
          window.scrollTo(0, scrollPositionRef.current);
          scrollPositionRef.current = null;
        }
      }, 0);
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [router]);

  return { saveScrollPosition };
};

export default useScrollRestoration;
