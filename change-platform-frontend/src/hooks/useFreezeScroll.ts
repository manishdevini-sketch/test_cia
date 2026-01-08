import { useState, useEffect } from 'react';

/**
 *
 * This hook is designed to manage the scroll position of a web page or a specific element. Its primary purpose is to "freeze" the current scroll position, preventing the page from scrolling when certain events occur, and then restore the scroll position to its original state
 */
const useFreezeScroll = () => {
  const [scrollPosition, setScrollPosition] = useState({ x: 0, y: 0 });

  const freezeScroll = () => {
    setScrollPosition({ x: window.scrollX, y: window.scrollY });
  };

  const restoreScroll = () => {
    window.scrollTo(scrollPosition.x, scrollPosition.y);
  };

  useEffect(() => {
    if (scrollPosition.x !== 0 || scrollPosition.y !== 0) {
      restoreScroll();
    }
  }, [scrollPosition]);

  return { freezeScroll, restoreScroll };
};

export default useFreezeScroll;
