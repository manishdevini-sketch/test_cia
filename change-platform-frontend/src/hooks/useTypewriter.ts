import { useState, useEffect } from 'react';

const useTypewriter = (text, speed) => {
  const [displayText, setDisplayText] = useState('');
  const [isWriting, setIsWriting] = useState(false);

  useEffect(() => {
    let currentIndex = 0;
    setIsWriting(true);

    const interval = setInterval(async () => {
      // instantly return text if speed is 0
      if (speed === 0) {
        await setDisplayText(text);
        setIsWriting(false);
        clearInterval(interval);
      } else if (currentIndex <= text.length) {
        await setDisplayText(text.substring(0, currentIndex));
        currentIndex++;
      } else {
        setIsWriting(false);
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return { displayText, isWriting };
};

export default useTypewriter;
