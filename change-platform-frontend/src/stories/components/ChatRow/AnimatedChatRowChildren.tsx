import LoadingAnimationElement from '@/stories/components/ChatRow/LoadingAnimationElement';
import React, { useEffect, useState } from 'react';

export default function AnimatedChatRowChildren({ children, delay, handleRendering, rendering }) {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    if (visibleCount < children.length) {
      const timer = setTimeout(() => {
        setVisibleCount((currentCount) => currentCount + 1);
        handleRendering(false);
      }, delay);

      // clean up the timeout if the component is unmounted or updated
      return () => {
        handleRendering(true);
        clearTimeout(timer);
      };
    }
    handleRendering(false);
    return () => {
      handleRendering(false);
    };
  }, [visibleCount, children.length, delay]);

  return (
    <div>
      {React.Children.map(children, (child, index) => (index < visibleCount ? child : null))}
      {rendering && <LoadingAnimationElement />}
    </div>
  );
}
