'use client';

// react
import { Dispatch, SetStateAction, useEffect } from 'react';

// next
import Link from 'next/link';

// markdown rendering
import ReactMarkdown from 'react-markdown';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  setIsChatOpen,
  setIsFabOpen,
  setIsWritingContent,
  VaChatAccessDimension,
  VaChatCategory,
  VAQueryCategory,
} from 'src/redux/slices/cid';
import { dispatch } from 'src/redux/store';

// eslint-disable-next-line import/no-extraneous-dependencies
import remarkGfm from 'remark-gfm';

// lib
import { format } from 'date-fns';

// mui
import {
  alpha,
  Box,
  Grid,
  Stack,
  styled,
  SxProps,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';

// static
import { noDataResponse } from 'src/_cmp_static/_cmp_chat';

// components
import { BackToInsightsBtn } from '@/app/(global)/insights-dashboard/chat/BackToInsightsBtn';
import { ChartVisualization } from '@/app/(global)/insights-dashboard/chat/ChartVisualization';
import { ChatError } from '@/app/(global)/insights-dashboard/chat/ChatError';
import { ComparisonTable } from '@/app/(global)/insights-dashboard/chat/components/table/ComparisonTable';
import { ProgramProjectSearchFieldRow } from '@/app/(global)/insights-dashboard/chat/components/table/SearchFieldRow/ProgramProjectSearchFieldRow';
import { NoComparisonTable } from '@/app/(global)/insights-dashboard/chat/NoComparisonTable';
import SuggestedChatTopics from '@/app/(global)/insights-dashboard/chat/SuggestedChatTopics';
import { UserInputMessage } from '@/stories/components/ChatRow/UserInputMessage';
import { RecommendationItems } from '@/stories/components/RecommendationItems/RecommendationItems';
import { OutlinedButton } from 'src/stories/components/Button';
import { FeedbackButtonForm } from 'src/stories/components/Button/FeedbackButton';
import ChatAvatarLoadingAnimation from 'src/stories/components/ChatRow/ChatAvatarLoadingAnimation';

// types
import { CardStarterProps } from '@/app/(global)/insights-dashboard/chat/IntroMessage';
import { CHAT_ROLES } from 'src/@types/paretosChat';

// utils
import { formatMessageWithLineBreak } from 'src/utils/formatChatMessage';

// hooks
import useTypewriter from 'src/hooks/useTypewriter';
import useVAChat from 'src/hooks/useVAChat';

// constants
import { DiscoverabilityCategory } from 'src/constants/insightsDashboard';

export interface ChatRowProps {
  // TODO - once APIs return consistent data, change it back to UIChatMessage
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  message: any;
  onActionClick?: (params: {
    prompt: string;
    dimensionId?: string;
    isBackendRequest?: boolean;
    accessDimension?: VaChatAccessDimension;
  }) => void;
  handleChatAnimationComplete?: (isWriting: boolean, displayText: string) => void;
  profilePicUrl?: string | undefined;
  messageIndex?: number;
  handleFeedback?: (
    response: string,
    index: number | undefined,
    questionId: string | undefined
  ) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  metricsWidget?: any;
  isLoadingElement?: boolean;
  isLastMessage?: boolean;
  discoverabilityCards: CardStarterProps[];
  handleDiscoverabilityCardsClick: (card: CardStarterProps) => void;
  isResponseDisabled?: boolean;
  scrollContainerRef?: React.RefObject<HTMLDivElement>;
  onPrompt?: () => void;
}

interface UserTagProps {
  name: string;
  time?: Date;
}

function getFormattedTime(time) {
  return time ? format(time, 'hh:mm a') : '';
}

function UserTag({ name, time }: UserTagProps) {
  const theme = useTheme();
  const userTagSx: SxProps = {
    ...theme.vaTypography.label.l.regular,
    color: theme.newPalette.texts[35],
    display: 'inline',
  };

  return (
    <Box>
      <Typography sx={userTagSx}>{name}</Typography>
      {time ? (
        <Typography sx={{ paddingLeft: '16px', ...userTagSx }}>{`${'Today, at'} ${getFormattedTime(
          time
        )}`}</Typography>
      ) : null}
    </Box>
  );
}

function LinkRenderer(props) {
  const { href, children } = props;
  return (
    <Link href={href} target="_blank" rel="noreferrer">
      {children}
    </Link>
  );
}

export function ChatRow({
  message,
  onActionClick,
  handleChatAnimationComplete,
  profilePicUrl,
  messageIndex,
  handleFeedback,
  metricsWidget,
  isLoadingElement,
  isLastMessage,
  discoverabilityCards,
  handleDiscoverabilityCardsClick,
  isResponseDisabled,
  scrollContainerRef,
  onPrompt,
}: ChatRowProps) {
  const theme = useTheme();

  const appInsightSessionData = useSelector((state: TRootState) => state.sessionAppInsight);
  const { sessionId } = appInsightSessionData.appInsightSession;
  const { isLoading } = useVAChat(sessionId);

  const CHAT_ANIMATION_SPEED = 10; // delay in ms per character to render
  const speed = message.role === CHAT_ROLES.ASSISTANT && isLastMessage ? CHAT_ANIMATION_SPEED : 0;
  const { displayText, isWriting } = useTypewriter(
    formatMessageWithLineBreak(message.content),
    speed
  );

  const StyledText = styled('div')({
    borderRadius: '5px',
    padding: '6px 12px 6px 12px ',
    textAlign: 'center',
    width: 'fit-content',
    color: theme.newPalette.neutrals[20],
    marginBottom: theme.spacing(2),
    marginTop: theme.spacing(3.5),
    backgroundColor: theme.newPalette.grape[90],
    ...theme.newTypography.graph.label.axis.m,
    [theme.breakpoints.up('xl')]: {
      fontSize: '14px',
      lineHeight: '20px',
    },
    [theme.breakpoints.down('lg')]: {
      fontSize: '12px',
      lineHeight: '12px',
    },
    [theme.breakpoints.between(1920, 2721)]: {
      fontSize: '14px',
      lineHeight: '20px',
    },
  });

  useEffect(() => {
    if (isLastMessage) {
      dispatch(setIsWritingContent(isWriting));
    }
    if (handleChatAnimationComplete) {
      handleChatAnimationComplete(isWriting, displayText);
    }
  }, [isWriting, displayText]);

  const handleClick = () => {
    dispatch(setIsChatOpen(false));
    dispatch(setIsFabOpen(false));
  };

  const isXLUp = useMediaQuery(theme.breakpoints.up('xl'));

  const discoverabilityDropdownOptions =
    message.accessDimension === VaChatAccessDimension.PROGRAM
      ? message.discoverability?.programs
      : message.accessDimension === VaChatAccessDimension.PROJECT ||
          (message.accessDimension === VaChatAccessDimension.STAKEHOLDER &&
            message.discoverability?.cardCategory === DiscoverabilityCategory.COMPARISON)
        ? message.discoverability?.projects
        : message.accessDimension === VaChatAccessDimension.STAKEHOLDER
          ? message.discoverability?.stakeholders
          : [];

  const handlePartialDiscoverability = (discoverabilityTopic) => {
    const discoverabilityCard = discoverabilityCards.filter(
      (eachCard) => eachCard.displayName === discoverabilityTopic
    )[0];

    if (discoverabilityCard) {
      if (discoverabilityCard.suggestionList && discoverabilityCard.suggestionList.length > 0) {
        handleDiscoverabilityCardsClick(discoverabilityCard);
      }
       else {
        onActionClick?.({ prompt: discoverabilityCard.prompt });
      }
    }
  };

  return message.role === CHAT_ROLES.SYSTEM || message.role === CHAT_ROLES.TOOL ? null : (
    <Stack
      sx={{
        width: '100%',
        marginBottom: message.role === CHAT_ROLES.USER ? theme.spacing(6) : theme.spacing(4),
      }}
      className="chat-row"
    >
      {message.role === CHAT_ROLES.ASSISTANT || message.role === CHAT_ROLES.FUNCTION ? (
        <Stack>
          <Grid item display={'flex'} sx={{ height: '64px', marginY: theme.spacing(3.5) }}>
            <Stack display={'flex'} direction={'row'} sx={{ marginY: 'auto' }}>
              <ChatAvatarLoadingAnimation isLoadingElement={isLoadingElement} />

              <Stack sx={{ paddingLeft: '24px', paddingTop: '22px' }}>
                <UserTag name="Corbis" />
              </Stack>
            </Stack>
          </Grid>

          {message.discoverability && (
            <ProgramProjectSearchFieldRow
              isProject={message.accessDimension === VaChatAccessDimension.PROJECT}
              isProgram={message.accessDimension === VaChatAccessDimension.PROGRAM}
              isStakeholder={message.accessDimension === VaChatAccessDimension.STAKEHOLDER}
              isCommunication={message.accessDimension === VaChatAccessDimension.COMMUNICATIONS}
              isComparisonStakeholder={
                message.accessDimension === VaChatAccessDimension.STAKEHOLDER &&
                message.discoverability?.cardCategory === DiscoverabilityCategory.COMPARISON
              }
              programProjectList={discoverabilityDropdownOptions}
              topFivePrograms={message.discoverability.top5Programs}
              topFiveProjects={message.discoverability.top5Projects}
              topFiveStakeholders={message.discoverability.top5Stakeholders}
              levels={message.discoverability.levels}
              cardCategory={message.discoverability.cardCategory}
              isResponseDisabled={isResponseDisabled}
              onNodatapillClick={handlePartialDiscoverability}
              onPrompt={onPrompt}
            />
          )}
          {metricsWidget?.image && (
            <Stack
              direction="row"
              sx={{
                backgroundColor: '#FFF',
                borderRadius: '16px',
                padding: theme.spacing(3),
                width: { xl: '430px', lg: '350px', md: '350px' },
                height: 'fit-content',
                boxShadow: `0px 2px 8px 0px ${alpha('#636363', 0.2)}`,
                marginBottom: theme.spacing(4),
              }}
            >
              <Box
                component="img"
                src={metricsWidget.image}
                sx={{
                  display: 'flex',
                  marginRight: theme.spacing(2),
                  width: '78px',
                  height: '100%',
                }}
              />
              <Stack
                direction="column"
                sx={{
                  width: '100%',
                  ...theme.vaTypography.bodyS.regular,
                  color: theme.newPalette.texts[20],
                  overflowWrap: 'anywhere',
                }}
              >
                {metricsWidget.content}
                <BackToInsightsBtn onClick={handleClick} />
              </Stack>
            </Stack>
          )}

          {((message.params_fe?.queryCategory &&
            message.params_fe?.accessDimension &&
            message.visualization?.length === 0 &&
            message.missing) ||
            message.emptyDataSet) && (
            <Box sx={{ marginBottom: theme.spacing(0.5) }}>
              <NoComparisonTable
                category={message?.params_fe?.queryCategory}
                accessDimension={message?.params_fe?.accessDimension}
              />
              <Typography
                sx={{
                  ...theme.vaTypography.bodyM.regular,
                  color: theme.newPalette.texts[20],
                  marginTop: theme.spacing(4),
                }}
              >
                {noDataResponse}
              </Typography>
            </Box>
          )}

          {!message.hasError && !message.emptyDataSet && (
            <Box
              className="va-message"
              sx={{
                '& ul > li:last-child': {
                  marginBottom: '0px !important',
                },
                color: theme.newPalette.texts[20],
                p: {
                  [theme.breakpoints.up('xl')]: {
                    fontSize: '18px',
                    lineHeight: '30px',
                  },
                  [theme.breakpoints.down('lg')]: {
                    fontSize: '16px',
                    lineHeight: '28px',
                  },
                },
                'p strong': {
                  fontWeight: 600,
                },
                'li strong': {
                  fontWeight: 600,
                },
              }}
              width={{ xl: '870px', lg: '710px', md: '710px' }}
            >
              {message.titleComponent}

              {!message.animation && !message.image && !message.missing && (
                <ReactMarkdown
                  components={{
                    a: LinkRenderer,
                    // eslint-disable-next-line react/no-unstable-nested-components
                    h4: ({ children }) => <StyledText>{children}</StyledText>,
                  }}
                  remarkPlugins={[remarkGfm]}
                >
                  {displayText}
                </ReactMarkdown>
              )}
              {message.animation && message.animation}
            </Box>
          )}

          {/* Retain User Input Chat History in case of error from API */}
          {message.hasError && (
            <UserInputMessage message={message.content} profilePicUrl={profilePicUrl} />
          )}
          {message.hasError && <ChatError errorCode={message.errorCode} />}
          {message.partialDiscoverability && !isWriting && (
            <Stack
              direction={'row'}
              flexWrap={'wrap'}
              columnGap={isXLUp ? 2 : 1.5}
              rowGap={isXLUp ? 2 : 1.5}
              sx={{
                width: '100%',
                marginTop: isXLUp ? theme.spacing(4) : 3.5,
              }}
            >
              {message.partialDiscoverability?.map((chip, index) => (
                <OutlinedButton
                  // eslint-disable-next-line react/no-array-index-key
                  key={index}
                  formatText={false}
                  sx={{
                    [theme.breakpoints.up('xl')]: {
                      padding: theme.spacing(1.5, 2.5),
                      ...theme.vaTypography.button.l,
                    },
                    [theme.breakpoints.down('xl')]: {
                      padding: theme.spacing(1.25, 3.25),
                      ...theme.vaTypography.button.m,
                    },
                    display: 'inline-block',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    justifyContent: 'flex-start',
                    flexWrap: 'wrap',
                    borderRadius: '100px',
                    borderColor: theme.palette.cmp.stroke60Bright,
                  }}
                  onClick={() => {
                    handlePartialDiscoverability(chip);
                  }}
                  disabled={isResponseDisabled}
                >
                  {chip}
                </OutlinedButton>
              ))}
            </Stack>
          )}
          {message.matches && (
            <Stack
              direction={'row'}
              flexWrap={'wrap'}
              gap={isXLUp ? 2 : 1.5}
              sx={{ width: '100%', paddingTop: isXLUp ? theme.spacing(4) : 3.5 }}
            >
              {message.matches?.map((chip, index) => (
                <OutlinedButton
                  // eslint-disable-next-line react/no-array-index-key
                  key={index}
                  formatText={false}
                  sx={{
                    [theme.breakpoints.up('xl')]: {
                      padding: theme.spacing(1.5, 2.5),
                      ...theme.vaTypography.button.l,
                    },
                    [theme.breakpoints.down('xl')]: {
                      padding: theme.spacing(1.25, 3.25),
                      ...theme.vaTypography.button.m,
                    },
                    display: 'inline-block',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    justifyContent: 'flex-start',
                    borderRadius: '100px',
                    borderColor: theme.palette.cmp.stroke60Bright,
                  }}
                  onClick={() => {
                    if (onActionClick) {
                      onActionClick({
                        prompt: chip.prompt,
                        dimensionId: chip.dimensionId,
                      });
                    }
                  }}
                  disabled={isResponseDisabled}
                >
                  {chip.text}
                </OutlinedButton>
              ))}
            </Stack>
          )}

          {!isWriting &&
          !message.emptyDataSet &&
          ((message.visualization && message.visualization?.dataset) ||
            (message.recommendations && message.recommendations.length !== 0)) ? (
            <>
              {message.visualization?.dataset?.period?.length > 0 && (
                <ChartVisualization
                  groupName={message.visualization?.dataset?.Name}
                  accessDimension={message.accessDimension}
                  visualization={message.visualization}
                />
              )}
              {message?.visualization?.dataset?.comparison &&
                message?.visualization?.dataset?.comparison?.length > 0 && (
                  <ComparisonTable
                    comparison={message?.visualization?.dataset?.comparison}
                    isProgram={message?.widget === VaChatCategory.PROGRAM_RISK}
                    isProject={message?.widget === VaChatCategory.PROJECT_RISK}
                    isStakeholder={message?.widget === VaChatCategory.STAKE_HOLDER_GROUP}
                    isCommunication={message?.widget === VaChatCategory.COMMUNICATIONS}
                    isCommsStakeholder={
                      message?.widget === VaChatCategory.COMMS_STAKEHOLDER ||
                      (message?.params_fe &&
                        message?.params_fe?.accessDimension === VaChatAccessDimension.STAKEHOLDER &&
                        (message?.params_fe?.queryCategory === VAQueryCategory.COMMUNICATION ||
                          message?.params_fe?.queryCategory === VaChatCategory.COMMUNICATIONS))
                    }
                    isCommunicationProgram={
                      message?.params_fe &&
                      message?.params_fe?.accessDimension === VaChatAccessDimension.PROGRAM &&
                      (message?.params_fe?.queryCategory === VAQueryCategory.COMMUNICATION ||
                        message?.params_fe?.queryCategory === VaChatCategory.COMMUNICATIONS)
                    }
                    isCommunicationProject={
                      message?.params_fe &&
                      message?.params_fe?.accessDimension === VaChatAccessDimension.PROJECT &&
                      (message?.params_fe?.queryCategory === VAQueryCategory.COMMUNICATION ||
                        message?.params_fe?.queryCategory === VaChatCategory.COMMUNICATIONS)
                    }
                    programName={message?.visualization?.dataset?.name}
                    scrollContainerRef={scrollContainerRef}
                    paramsFe={message?.params_fe}
                    accessDimension={message?.params_fe?.accessDimension ?? message.accessDimension}
                  />
                )}
              <RecommendationItems
                recommendations={message.recommendations}
                infoField={message.recommendationText}
              />
            </>
          ) : null}
          {/* interactive element if it exists */}
          {message.interactiveElement ? <Box>{message.interactiveElement}</Box> : null}
          {message.role === CHAT_ROLES.ASSISTANT &&
          handleFeedback &&
          !isWriting &&
          (message.visualization || message.discoverability || message.content.length) ? (
            <FeedbackButtonForm
              messageIndex={messageIndex}
              handleFeedback={handleFeedback}
              sx={{ marginTop: theme.spacing(4) }}
              questionId={message.questionUID}
              isResponseDisabled={isResponseDisabled}
            />
          ) : null}
          {message.suggestedChatTopics && !message.emptyDataSet && !isWriting ? (
            <SuggestedChatTopics
              suggestedChatTopics={message.suggestedChatTopics}
              handleTopicClick={(suggestedChatTopic: string) => {
                if (onActionClick) {
                  onActionClick({ prompt: suggestedChatTopic });
                }
              }}
              isResponseDisabled={isResponseDisabled}
            />
          ) : null}
        </Stack>
      ) : (
        <UserInputMessage message={message.content} profilePicUrl={profilePicUrl} />
      )}
    </Stack>
  );
}
