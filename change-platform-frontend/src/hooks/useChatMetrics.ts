import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setIsChatOpen, setIsFabOpen } from 'src/redux/slices/cid';
import { dispatch } from 'src/redux/store';

export const useChatMetrics = () => {
  const { isFabOpen, isChatOpen } = useSelector((state: TRootState) => state.cid);

  const chatBoxRef = useRef(null);
  const chatFabRef = useRef(null);
  const chatPromptRef = useRef(null);

  const dispatchIsChatOpen = (_isChatOpen: boolean) => {
    dispatch(setIsChatOpen(_isChatOpen));
  };

  function setDisplayChatModal(showChat: boolean) {
    // Disable background scrolling whilst the chat modal is open
    if (typeof window !== 'undefined' && window.document) {
      document.documentElement.setAttribute('overflowY', showChat ? 'hidden' : 'unset');
      document.body.style.overflowY = showChat ? 'hidden' : 'unset';
    }

    if (chatBoxRef.current != null) {
      const chatRef = chatBoxRef.current as HTMLDivElement | null;
      if (chatRef) {
        chatRef.style.display = showChat ? 'flex' : 'none';
      }
    }

    if (chatFabRef.current != null) {
      const fabRef = chatFabRef.current as HTMLElement | null;
      if (fabRef) {
        fabRef.style.display = showChat ? 'none' : 'block';
      }
    }

    if (!showChat) {
      dispatch(setIsChatOpen(false));
      dispatch(setIsFabOpen(false));
    }
  }

  function setDisplayChatPromptModal(showChatPrompt: boolean) {
    // Disable background scrolling whilst the chat modal is open
    if (typeof window !== 'undefined' && window.document) {
      document.documentElement.setAttribute('overflowY', showChatPrompt ? 'hidden' : 'unset');
    }

    if (chatPromptRef.current != null) {
      const chatRef = chatPromptRef.current as HTMLDivElement | null;
      if (chatRef) {
        chatRef.style.display = showChatPrompt ? 'flex' : 'none';
      }
    }

    if (chatFabRef.current != null) {
      const fabRef = chatFabRef.current as HTMLElement | null;
      if (fabRef) {
        fabRef.style.display = showChatPrompt ? 'none' : 'block';
      }
    }
  }

  useEffect(() => {
    if (localStorage?.getItem('hideMetricsChatPrompt') === 'true' && isFabOpen) {
      dispatchIsChatOpen(true);
      setDisplayChatPromptModal(false);
    } else {
      setDisplayChatPromptModal(isFabOpen);
    }
  }, [isFabOpen]);

  useEffect(() => {
    setDisplayChatModal(isChatOpen);
  }, [isChatOpen]);

  return {
    setDisplayChatModal,
    setDisplayChatPromptModal,
    setIsChatOpen: dispatchIsChatOpen,
    chatBoxRef,
    chatFabRef,
    chatPromptRef,
    isFabOpen,
  };
};
