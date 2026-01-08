'use client';

// react
import { useEffect } from 'react';

// next
import { useRouter } from 'next/navigation';

const useLinkClickHandler = (isDirty, setTargetUrl) => {
  const router = useRouter();

  useEffect(() => {
    const handleClick = (event) => {
      const target = event.target.closest('a') ? event.target.closest('a') : event.target.href;
      if (target && isDirty) {
        event.preventDefault();
        router.back();
      }
      setTargetUrl(target);
    };

    document.addEventListener('click', handleClick);

    return () => {
      document.removeEventListener('click', handleClick);
    };
  }, [isDirty, router, setTargetUrl]);
};

export default useLinkClickHandler;
