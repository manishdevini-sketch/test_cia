'use client';

// react
import { useEffect, useRef, useState } from 'react';

// mui
import { Box, Grid, IconButton, Slide, Stack, useTheme } from '@mui/material';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  setCardMetricsMessage,
  setIsLoadingContent,
  VaChatAccessDimension,
  VaChatCategory,
} from 'src/redux/slices/cid';
import { dispatch } from 'src/redux/store';

// lib
import { throttle } from 'lodash';

// components
import IntroMessage, { HelpSection } from '@/app/(global)/insights-dashboard/chat/IntroMessage';
import { ChatInput } from 'src/stories/components/ChatInput';
import { ChatRow } from 'src/stories/components/ChatRow/ChatRow';
import { Iconify } from 'src/stories/components/Iconify';

// custom hooks
import useAnalytics from 'src/hooks/backend/useAnalytics';
import useAvatarImage from 'src/hooks/useAvatarImage';
import useConversationStarters from 'src/hooks/useConversationStarters';
import useFeedback from 'src/hooks/useFeedback';
import useVAChat from 'src/hooks/useVAChat';

// types
import { CHAT_ROLES, UIChatMessage } from 'src/@types/paretosChat';

// css for styled markdown
import 'src/app/(global)/insights-dashboard/chat/ChatComponent.css';
import { getDiscoverabilityType } from 'src/utils/utils';
import { DiscoverabilityCategory } from 'src/constants/insightsDashboard';
import { setIsCardFocused, setShowHelpSection } from 'src/redux/slices/conversationStarter';

export function ChatComponent() {
  const theme = useTheme();
  const appInsightSessionData = useSelector((state: TRootState) => state.sessionAppInsight);
  const { sessionId } = appInsightSessionData.appInsightSession;
  const { cardMetricsMessage, isChatOpen } = useSelector((state: TRootState) => state.cid);
  const { messages, handleInputChange, handleSubmit, append, isLoading, isWriting } =
    useVAChat(sessionId);

  const {
    conversationStarters,
    keyword,
    suggestionList,
    selectedCard,
    handleClickCard,
    handleClearCard,
    handleClearSuggestionList,
  } = useConversationStarters();
  const { trackCustomEvent } = useAnalytics();

  const lastMessageRef = useRef<HTMLInputElement>(null);
  const chatContainerRef = useRef<HTMLInputElement>(null);
  const [inputValue, setInputValue] = useState<string>('');
  const [autoScrollEnabled, setAutoScrollEnabled] = useState<boolean>(true);
  const [showScrollButton, setShowScrollButton] = useState<boolean>(false);
  const [isCurrentChatStarted, setIsCurrentChatStarted] = useState<boolean>(false);

  const { imageUrl: profilePicUrl } = useAvatarImage();
  const { sendFeedback } = useFeedback();
  const { showHelpSection, isCardFocused } = useSelector(
    (state: TRootState) => state.conversationStarter
  );

  // get last message index in the messages array
  const lastMessageIndex = messages.length - 1;

  const handleNewPrompt = ({
    prompt,
    isBackendRequest,
    accessDimension,
    dimensionId,
    programName,
    programId,
    projectId,
    projectName,
  }: {
    programName?: string;
    programId?: string;
    projectId?: string;
    projectName?: string;
    prompt: string;
    isBackendRequest?: boolean;
    accessDimension?: VaChatAccessDimension;
    dimensionId?: string;
  }) => {
    const doNotSendMessage = isBackendRequest || false; // do not send if BE Request
    const selectedCategory =
      selectedCard?.cardCategory === DiscoverabilityCategory.KNOW_FEEL_DO
        ? selectedCard.suggestionList?.find((p) => p.text === prompt)?.category
        : selectedCard?.cardCategory;
    const message: UIChatMessage = {
      id: crypto.randomUUID(), // questionUID
      sessionId,
      createdAt: new Date(),
      content: `${prompt}`,
      role: CHAT_ROLES.USER,
      vaChatRequest: {
        dimensionId: dimensionId ?? '',
        query: prompt,
        queryCategory: getDiscoverabilityType(selectedCategory!) ?? VaChatCategory.OPEN_CHAT,
        accessDimension: accessDimension ?? VaChatAccessDimension.ENTERPRISE,
      },
      cardCategory: isBackendRequest && selectedCategory ? selectedCategory : undefined,
      programId: programId ?? '',
      programName: programName ?? '',
      projectId: projectId ?? '',
      projectName: projectName ?? '',
    };
    handleClearSuggestionList();
    handleClearCard();
    setAutoScrollEnabled(true);
    setIsCurrentChatStarted(true);
    append(message, doNotSendMessage);
  };

  useEffect(() => {
    dispatch(setIsLoadingContent(false));
  }, []);

  useEffect(() => {
    if (!isChatOpen) {
      handleClearCard();
      handleClearSuggestionList();
    }
  }, [isChatOpen]);

  // Append metrics message to chat
  useEffect(() => {
    if (cardMetricsMessage && isChatOpen) {
      const cardMessage = { ...cardMetricsMessage };

      const message: UIChatMessage = {
        id: crypto.randomUUID(),
        sessionId,
        createdAt: new Date(),
        content: `${cardMessage.message}`,
        role: CHAT_ROLES.TOOL,
        metricsWidget: {
          image: cardMessage.card.previewImageUrl,
          content: cardMessage.messageChatDisplay || '',
        },
        vaChatRequest: cardMessage.vaChatRequest,
      };

      setAutoScrollEnabled(true);
      setIsCurrentChatStarted(true);
      append(message);
      dispatch(setCardMetricsMessage(null));
    }
  }, [cardMetricsMessage, isChatOpen]);

  // Set the input value to the keyword if it exists
  useEffect(() => {
    if (keyword) {
      setInputValue(keyword);
    } else {
      setInputValue('');
    }
  }, [keyword]);

  const handleInputValueChange = (event) => {
    setInputValue(event.target.value);
    handleInputChange(event);
  };

  const handleInputSubmit = (event) => {
    if (inputValue && !isLoading) {
      setIsCurrentChatStarted(true);
      handleSubmit(event);
      setInputValue('');
      trackCustomEvent(`CID Chat | SUBMIT`);
      setAutoScrollEnabled(true);
      handleClearCard();
      handleClearSuggestionList();
    } else {
      event.preventDefault();
    }
  };

  const handleScroll = () => {
    if (chatContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
      const bottomTolerance = 50;
      if (scrollTop + clientHeight < scrollHeight - bottomTolerance) {
        setShowScrollButton(true);
        setAutoScrollEnabled(false);
      } else {
        setShowScrollButton(false);
        setAutoScrollEnabled(true);
      }
    }
  };

  const SCROLL_THROTTLE_DELAY = 700; // time to trigger the scroll into view delay in ms
  const scrollToEnd = throttle(() => {
    lastMessageRef?.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, SCROLL_THROTTLE_DELAY);

  const scrollIntoView = () => {
    if (autoScrollEnabled) {
      scrollToEnd();
    }
  };

  const handleChatAnimationComplete = (_isWriting, _displayText) => {
    scrollIntoView();
  };

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  };

  useEffect(() => {
    // Scroll to the input when the component mounts or when specific conditions are met
    if ((lastMessageRef && lastMessageRef.current && autoScrollEnabled) || isLoading) {
      setTimeout(() => {
        scrollIntoView();
      }, 200);
    }
  }, [messages, isLoading]);

  const handleFeedback = (response, index, questionId) => {
    sendFeedback({
      questionUId: questionId,
      feedbackCategories: response === 'THUMBS_UP' ? 'POSITIVE' : 'NEGATIVE',
    });
    trackCustomEvent(`CID Chat | ${response}`);
  };

  const handlePrompt = () => {
    setAutoScrollEnabled(true); // set autoScrollEnabled to true to scroll to the bottom when  new prompt is added
  };

  let idCounter = 0;

  function generateUniqueId() {
    // eslint-disable-next-line no-plusplus
    return `id-${idCounter++}`;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleButtonClick = (card: any) => {
    handleClickCard(card);
    dispatch(setIsCardFocused(true));
  };

  return (
    <>
      <Box
        ref={chatContainerRef}
        onScroll={handleScroll}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          paddingTop: { xl: '96px', lg: '88px', md: '88px' },
          paddingLeft: '10px',
          height: 'calc(100% - 100px)',
          overflowY: 'auto',
          msOverflowStyle: 'none',
          '::-webkit-scrollbar': {
            display: 'none',
          },
          outline: 'none',
        }}
        className={isChatOpen ? 'chat-component-modal-insights-dashboard' : ''}
      >
        <Box sx={{ margin: 'auto', width: { xs: '800px', lg: '1080px', xl: '1310px' } }}>
          <IntroMessage
            cards={conversationStarters}
            handleNewPrompt={handleNewPrompt}
            onClick={handleButtonClick}
          />
          <Box className="paretos-chat" sx={{ padding: '0', margin: '0' }}>
            {messages.map((m, index) =>
              m.role === CHAT_ROLES.SYSTEM ? null : (
                <ChatRow
                  message={m}
                  metricsWidget={
                    messages[index - 1]?.role === CHAT_ROLES.TOOL &&
                    messages[index - 1]?.metricsWidget
                  }
                  // eslint-disable-next-line react/no-array-index-key
                  key={generateUniqueId()}
                  onActionClick={handleNewPrompt}
                  handleChatAnimationComplete={handleChatAnimationComplete}
                  profilePicUrl={profilePicUrl?.toString() || ''}
                  messageIndex={index}
                  handleFeedback={handleFeedback}
                  isLoadingElement={index === messages.length - 1}
                  isLastMessage={isCurrentChatStarted && index === messages.length - 1}
                  discoverabilityCards={conversationStarters}
                  handleDiscoverabilityCardsClick={handleClickCard}
                  isResponseDisabled={lastMessageIndex !== index && (isLoading || isWriting)}
                  scrollContainerRef={chatContainerRef}
                  onPrompt={handlePrompt}
                />
              )
            )}
          </Box>
          <Box ref={lastMessageRef} sx={{ flexGrow: 1 }} />
        </Box>
      </Box>
      {messages.length > 1 &&
        showScrollButton &&
        chatContainerRef.current &&
        chatContainerRef.current.scrollHeight > chatContainerRef.current.clientHeight && (
          <IconButton
            onClick={scrollToBottom}
            sx={{
              position: 'sticky',
              height: '48px',
              width: '48px',
              bottom: '165px',
              left: '50%',
              zIndex: 100,
              transform: 'translateX(-50%)',
              backgroundColor: theme.palette.common.white,
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
              '&:hover': {
                backgroundColor: theme.palette.grey[200],
              },
            }}
          >
            <Iconify icon={'mdi:arrow-down'} width={24} height={24} />
          </IconButton>
        )}

      <Slide
        direction="up"
        in={showHelpSection}
        mountOnEnter
        unmountOnExit
        timeout={300}
        easing={'ease-in-out'}
      >
        <Stack
          sx={{
            position: 'absolute',
            bottom: 203,
            width: '100%',
            alignItems: 'center',
            background: '#f7f7f7',
            paddingTop: theme.spacing(4),
            zIndex: 50,
          }}
        >
          <Box
            sx={{
              position: 'relative',
              zIndex: 1,
              [theme.breakpoints.only('xl')]: {
                width: '1070px',
                mb: 2.75,
              },
              [theme.breakpoints.only('lg')]: {
                width: '874px',
                mb: 6.25,
              },
              [theme.breakpoints.only('md')]: {
                width: '604px',
                mb: 3,
              },
            }}
          >
            {/* The Help Section */}
            <HelpSection
              cards={conversationStarters}
              handleOnPrompt={handleNewPrompt}
              onClick={(card) => handleButtonClick(card)}
              isCardStarter
              handleShowHelpSection={() => dispatch(setShowHelpSection(false))}
            />
          </Box>
        </Stack>
      </Slide>

      <Box
        sx={{
          position: 'sticky',
          bottom: 0,
          backgroundColor: '#f7f7f7',
          margin:
            showScrollButton &&
            chatContainerRef.current &&
            chatContainerRef.current.scrollHeight > chatContainerRef.current.clientHeight
              ? '-40px 0px 0px 0px'
              : '-20px 0px 0px 0px',
          padding: 0,
          alignSelf: 'center',
          width: '100vw',
          zIndex: 99,
        }}
      >
        <Grid container alignItems="center" justifyContent="center" sx={{ height: 'inherit' }}>
          <Grid item sx={{ paddingTop: 3.1 }}>
            <ChatInput
              handleSubmit={handleInputSubmit}
              inputValue={inputValue}
              setInputValue={setInputValue}
              handleInputChange={handleInputValueChange}
              hideAttachment
              hideMicrophone
              handleNewPrompt={handleNewPrompt}
              suggestions={suggestionList}
              setShowScrollButton={setShowScrollButton}
              showHelpSection={showHelpSection}
              handleButtonClick={() => dispatch(setShowHelpSection(true))}
              sx={{
                border: isCardFocused ? `1px solid ${theme.newPalette.blue[70]}` : 'none',
              }}
            />
          </Grid>
        </Grid>
      </Box>
    </>
  );
}
