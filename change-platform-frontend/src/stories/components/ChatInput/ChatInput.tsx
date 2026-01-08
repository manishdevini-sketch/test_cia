// react
import { FormEvent, ChangeEvent, useState, useEffect, useRef, use } from 'react';

// mui
import {
  IconButton,
  InputAdornment,
  OutlinedInput,
  Stack,
  Typography,
  SxProps,
  useTheme,
  Box,
  List,
  ListItemButton,
} from '@mui/material';

// hook
import useVAChat from 'src/hooks/useVAChat';
import { resetState } from 'src/redux/slices/va';
import { VaChatAccessDimension } from 'src/redux/slices/cid';
import useConversationStarters from 'src/hooks/useConversationStarters';

// components
import { Iconify } from 'src/stories/components/Iconify';
import { CIDTooltip } from 'src/app/(global)/insights-dashboard/metrics/shared/CIDTooltip';

import DeletionModal from 'src/stories/components/DeletionModal/DeletionModal';

// redux
import { useSelector, useDispatch } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

// types
import { Suggestion } from '@/app/(global)/insights-dashboard/chat/IntroMessage';
import { dispatch } from 'src/redux/store';
import { deleteChatConversation } from 'src/_cmp_static/_validation_modal';
import { setAppInsightSession } from 'src/redux/slices/sessionAppInsight';
import { setIsCardFocused, setShowHelpSection } from 'src/redux/slices/conversationStarter';
import { OutlinedChatButton } from 'src/stories/components/Button';

export interface ChatInputProps {
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
  inputValue: string;
  setInputValue: (val: string) => void;
  handleInputChange?: (e: ChangeEvent<HTMLInputElement> | ChangeEvent<HTMLTextAreaElement>) => void;
  onStartAdornmentClick?: () => void;
  sx?: SxProps;
  hideAttachment?: boolean;
  hideMicrophone?: boolean;
  suggestions?: Suggestion[];
  handleNewPrompt: (params: {
    prompt: string;
    dimensionId?: string;
    isBackendRequest?: boolean;
    accessDimension?: VaChatAccessDimension;
  }) => void;
  setShowScrollButton?: (val: boolean) => void;
  showHelpSection?: boolean;
  handleButtonClick?: () => void;
}

function ChatInput({
  handleSubmit,
  inputValue,
  setInputValue,
  handleInputChange,
  onStartAdornmentClick,
  sx,
  hideAttachment,
  hideMicrophone,
  suggestions,
  handleNewPrompt,
  setShowScrollButton,
  showHelpSection,
  handleButtonClick,
}: ChatInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const appInsightSessionData = useSelector((state: TRootState) => state.sessionAppInsight);
  const { sessionId } = appInsightSessionData.appInsightSession;
  const [showTooltip, setShowTooltip] = useState<boolean>(false);
  const { isLoading, isWriting, messages } = useVAChat(sessionId);
  const theme = useTheme();
  const [inputHasFocus, setInputHasFocus] = useState<boolean>(false);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [list, setList] = useState<Suggestion[] | undefined>(suggestions || []);
  const [boxHeight, setBoxHeight] = useState<string | number>('auto');
  const [isConversationStarted, setIsConversationStarted] = useState<boolean>(false);

  const dispatch = useDispatch();

  const { keyword, suggestionList } = useConversationStarters();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Check if the click is outside of inputRef and suggestionsRef
      if (
        inputRef.current &&
        !inputRef.current.contains(event.target as Node) &&
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node)
      ) {
        setList([]); // Clear the suggestions list
        setShowSuggestions(false); // Hide the suggestions box
      }
    };

    // Add the event listener for click
    document.addEventListener('click', handleClickOutside);

    // Clean up the event listener on component unmount
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [setList, setShowSuggestions]);

  useEffect(() => {
    if (!showSuggestions) {
      dispatch(setIsCardFocused(false));
    } else {
      dispatch(setIsCardFocused(true));
    }
  }, [showSuggestions]);

  useEffect(() => {
    const adjustBoxHeight = () => {
      const windowHeight = window.innerHeight;

      if (windowHeight <= 721) {
        // When window height is less than 721px
        setBoxHeight(172);
      } else {
        // When window height is 721px or larger
        setBoxHeight(320);
      }
    };
    adjustBoxHeight();
    window.addEventListener('resize', adjustBoxHeight);
    return () => {
      window.removeEventListener('resize', adjustBoxHeight);
    };
  }, []);

  useEffect(() => {
    if (showTooltip && !(isLoading || isWriting)) {
      setShowTooltip(false);
    }
  }, [isLoading, isWriting, showTooltip, setShowTooltip]);

  useEffect(() => {
    const activeSuggestions =
      suggestionList?.length > 0
        ? suggestionList
        : (suggestions ?? []).length > 0
          ? suggestions
          : [];

    const hasSuggestions = (activeSuggestions ?? []).length > 0;

    setList(activeSuggestions);
    setShowSuggestions(hasSuggestions);

    if (hasSuggestions && inputRef.current) {
      setInputHasFocus(true);
    }
  }, [suggestions, suggestionList]);

  // Set the input value to the keyword if it exists
  useEffect(() => {
    if (keyword) {
      setInputValue(keyword);
    } else {
      setInputValue('');
    }
  }, [keyword]);

  useEffect(() => {
    if (list && list.length > 0) {
      setShowSuggestions(true);
      if (setShowScrollButton) setShowScrollButton(false);
    } else {
      setShowSuggestions(false);
      if (setShowScrollButton) setShowScrollButton(true);
    }
  }, [list]);

  const isChatOpen = useSelector((state: TRootState) => state.cid.isChatOpen);
  const [isDeletionModalOpen, setIsDeletionModalOpen] = useState<boolean>(false);

  const handleCloseModal = () => {
    setIsDeletionModalOpen(false);
  };

  const handleConfirmDeletion = () => {
    dispatch(resetState());
    const randomUUID = crypto.randomUUID();
    dispatch(setAppInsightSession({ sessionId: randomUUID }));
    setIsDeletionModalOpen(false);
  };

  const handleDeleteSelected = () => {
    setIsDeletionModalOpen(true);
  };

  useEffect(() => {
    if (isChatOpen && inputRef.current) {
      inputRef.current.focus();

      // Added this hacky solution to make it work each time the chat opens, unsure why it doesn't focus after the first time. (I think something)
      setTimeout(() => {
        if (document.activeElement !== inputRef.current) inputRef.current?.focus();
      }, 100);
    }
  }, [isChatOpen]);

  const handleSubmissionEvent = (event) => {
    event.preventDefault();

    if (inputValue) {
      if (!isLoading && !isWriting) {
        handleSubmit(event as unknown as FormEvent<HTMLFormElement>);
        setInputValue('');
      } else {
        setShowTooltip(true);
      }
    }
  };

  const handleSelectSuggestion = (suggestion: Suggestion) => {
    setShowSuggestions(false);
    handleNewPrompt({
      prompt: suggestion.text,
      isBackendRequest: suggestion.isBackendRequest,
      accessDimension: suggestion.accessDimension,
    });
    dispatch(setIsCardFocused(false));
    dispatch(setShowHelpSection(false));
  };

  const handleChange = (event) => {
    const value = event.target.value;
    setInputValue(value);

    if (value) {
      // Filter suggestions based on input
      const filteredSuggestions =
        suggestions &&
        suggestions.filter((suggestion) =>
          suggestion.text.toLowerCase().includes(value.toLowerCase())
        );
      setList(filteredSuggestions);
    } else {
      setList([]);
    }

    if (handleInputChange) {
      handleInputChange(event as ChangeEvent<HTMLInputElement>);
    }
  };

  const highlightMatchingText = (text: string, inputText: string) => {
    if (!inputText) return text;

    const parts = text.split(new RegExp(`(${inputText})`, 'gi'));
    return (
      <span>
        {parts.map((part, index) =>
          part.toLowerCase() === inputText.toLowerCase() ? (
            // eslint-disable-next-line react/no-array-index-key
            <span key={index} style={{ color: theme.newPalette.texts[44] }}>
              {part}
            </span>
          ) : (
            part
          )
        )}
      </span>
    );
  };

  return (
    <form
      onSubmit={(event) => {
        handleSubmissionEvent(event);
      }}
    >
      <Stack
        direction={'column'}
        sx={{
          [theme.breakpoints.only('xl')]: {
            width: '1070px',
          },
          [theme.breakpoints.only('lg')]: {
            width: '874px',
          },
          [theme.breakpoints.only('md')]: {
            width: '604px',
          },
          alignItems: 'center',
        }}
      >
        {/* Suggestions Box here */}
        {showSuggestions && list && (
          <Box
            ref={suggestionsRef}
            sx={{
              [theme.breakpoints.only('xl')]: {
                width: '1043px',
              },
              [theme.breakpoints.only('lg')]: {
                width: '826px',
              },
              [theme.breakpoints.only('md')]: {
                width: '557px',
              },
              padding: theme.spacing(2, 1),
              boxShadow: '0px 3px 16px 2px rgba(0, 0, 0, 0.12)',
              borderRadius: theme.spacing(1),
              width: '100%',
              position: 'absolute',
              marginTop: list.length > 3 ? theme.spacing(-24) : theme.spacing(-19),
              background: theme.newPalette.common.white,
              bottom: { xl: '180px', xs: '195px' },
              zIndex: 1,
            }}
          >
            <List
              sx={{
                overflowY: 'auto',
                maxHeight: boxHeight,
                '&::-webkit-scrollbar': { width: 20 },
                '&::-webkit-scrollbar-thumb': {
                  background: theme.palette.grey[375],
                  borderRadius: theme.spacing(1.25),
                  border: `${theme.spacing(0.9)} solid transparent`,
                  backgroundClip: 'content-box',
                },
                padding: 0,
              }}
            >
              {list?.map((suggestion) => {
                const id = crypto.randomUUID();
                return (
                  <ListItemButton
                    sx={{
                      '&:hover': {
                        background: theme.newPalette.blue[96],
                        borderRadius: theme.spacing(1),
                      },
                      '&:focus': {
                        background: theme.newPalette.blue[96],
                        outline: 'none',
                      },
                      paddingLeft: theme.spacing(3),
                      paddingRight: theme.spacing(3),
                      width: '100%',
                      left: 0,
                    }}
                    key={id}
                    tabIndex={0}
                    onClick={() => handleSelectSuggestion(suggestion)}
                  >
                    {highlightMatchingText(suggestion.text, inputValue)}
                  </ListItemButton>
                );
              })}
            </List>
          </Box>
        )}

        <Box
          sx={{
            position: 'relative',
            zIndex: 99,
            alignItems: 'flex-end',
            boxShadow: `0px 0px 16px 0px rgba(0, 0, 0, 0.08)`,
            top: theme.spacing(0.125),
            borderRadius: theme.spacing(4),
            [theme.breakpoints.up('xl')]: {
              width: '1090px',
              height: 'auto',
            },
            [theme.breakpoints.up('lg')]: {
              width: '876px',
              height: 'auto',
            },
            [theme.breakpoints.up('md')]: {
              width: '606px',
              height: 'auto',
            },
            '.MuiOutlinedInput-notchedOutline': { border: '2px yellow' },
            background: theme.palette.common.white,
            'input::-webkit-input-placeholder': {
              color: theme.newPalette.texts[44],
              ...theme.newTypography.body.regular.m,
            },
            '.MuiOutlinedInput-input': {
              [theme.breakpoints.up('xl')]: {
                minWidth: '998px',
              },
              [theme.breakpoints.up('lg')]: {
                minWidth: '786px',
              },
              [theme.breakpoints.up('md')]: {
                minWidth: '514px',
              },
              height: 'auto',
              marginTop: theme.spacing(2),
            },
            ':has(input:focus)': {
              border: `1px solid ${theme.newPalette.blue[70]}`,
            },
            '& .MuiInputBase-input': {
              overflow: 'auto',
              textOverflow: 'ellipsis',
            },
            ':focus-within': {
              border: `1px solid ${theme.newPalette.blue[70]}`,
            },
            color: theme.newPalette.texts[20],
            ...sx,
          }}
        >
          <OutlinedInput
            inputRef={inputRef}
            value={inputValue}
            fullWidth
            maxRows={8}
            multiline
            onChange={handleChange}
            onFocus={() => {
              setInputHasFocus(true);
            }}
            onBlur={() => {
              setInputHasFocus(false);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && event.altKey) {
                event.preventDefault();
                const { selectionStart, selectionEnd, value } = event.target as HTMLInputElement;
                const newValue = `${value.substring(0, selectionStart ?? 0)}\n${value.substring(selectionEnd ?? 0)}`;
                setInputValue(newValue);
                setTimeout(() => {
                  if (inputRef.current) {
                    // eslint-disable-next-line no-multi-assign
                    inputRef.current.selectionStart = inputRef.current.selectionEnd =
                      (selectionStart ?? 0) + 1;
                  }
                }, 0);
              } else if (event.key === 'Enter') {
                handleSubmissionEvent(event);
              }
            }}
            placeholder="Ask your question here."
            inputProps={{ maxLength: 5000 }}
            startAdornment={
              <InputAdornment
                position="start"
                sx={{
                  paddingRight: theme.spacing(1.75),
                }}
              >
                {!hideAttachment && (
                  <IconButton
                    sx={{
                      border: `1px solid ${theme.palette.grey[850]}`,
                      width: theme.spacing(5.5),
                      height: theme.spacing(5.5),
                      '&:focus-visible': {
                        outline: `2px solid ${theme.palette.action.focus}`,
                        outlineOffset: theme.spacing(0.4),
                        borderRadius: theme.shape.borderRadius,
                      },
                    }}
                    disableRipple
                    onClick={onStartAdornmentClick}
                  >
                    <Iconify
                      icon={'mdi:paperclip'}
                      width={theme.spacing(3.5)}
                      height={theme.spacing(3.5)}
                    />
                  </IconButton>
                )}
              </InputAdornment>
            }
            endAdornment={
              <InputAdornment
                position="end"
                sx={{
                  width: '100%',
                  marginBottom: '15px',
                  gap: theme.spacing(2),
                }}
              >
                {!hideMicrophone && (
                  <IconButton
                    disableRipple
                    sx={{
                      '&:focus-visible': {
                        outline: `2px solid ${theme.palette.action.focus}`,
                        outlineOffset: theme.spacing(0.4),
                        borderRadius: theme.shape.borderRadius,
                      },
                    }}
                  >
                    <Iconify
                      icon={'ic:baseline-mic-none'}
                      width={theme.spacing(3.5)}
                      height={theme.spacing(3.5)}
                    />
                  </IconButton>
                )}
                <CIDTooltip
                  enableDuringChat
                  backgroundColor={theme.palette.grey[2000]}
                  content={
                    <Stack
                      sx={{
                        padding: '4px 16px 4px 16px',
                        borderRadius: '4px',
                        color: theme.palette.grey[0],
                        border: 'none',
                      }}
                    >
                      Responding, please wait
                    </Stack>
                  }
                  disableTooltip={!isLoading && !isWriting}
                  placement={'top'}
                  enterDelay={100}
                  exitDelay={100}
                  arrowColor={theme.palette.grey[2000]}
                  open={showTooltip && (isLoading || isWriting)}
                >
                  <IconButton
                    tabIndex={inputValue ? 0 : -1}
                    data-testid="send-button"
                    sx={{
                      position: 'absolute',
                      bottom: 6,
                      right: 6,
                      cursor:
                        (!isLoading || !isWriting) && inputHasFocus && inputValue
                          ? 'pointer'
                          : 'default',
                      borderRadius: '100px',
                      height: theme.spacing(5.5),
                      width: theme.spacing(5.5),
                      display: 'flex',
                      '&:focus-visible': {
                        outline: `2px solid ${theme.palette.action.focus}`,
                        outlineOffset: theme.spacing(0.4),
                        borderRadius: theme.shape.borderRadius,
                      },
                    }}
                    disableRipple
                    onClick={(event) => {
                      handleSubmissionEvent(event);
                    }}
                    onMouseEnter={() => {
                      setShowTooltip(true);
                    }}
                    onMouseLeave={() => {
                      setShowTooltip(false);
                    }}
                  >
                    {
                      <Iconify
                        icon={'material-symbols:send'}
                        width={'56px'}
                        height={'56px'}
                        sx={{
                          color:
                            !inputValue || isLoading || isWriting
                              ? theme.newPalette.neutrals[60]
                              : theme.newPalette.neutrals[20],
                          '&:hover': {
                            color:
                              !inputValue || isLoading || isWriting
                                ? theme.newPalette.neutrals[60]
                                : theme.newPalette.grape[60],
                          },
                          '&:active': {
                            color:
                              !inputValue || isLoading || isWriting
                                ? theme.newPalette.neutrals[60]
                                : theme.newPalette.grape[40],
                          },
                        }}
                      />
                    }
                  </IconButton>
                </CIDTooltip>
              </InputAdornment>
            }
          />
          <Stack
            sx={{
              padding: theme.spacing(0, 3, 3, 3),
              minWidth: '64px',
              flexDirection: 'row',
              alignItems: 'flex-start',
            }}
          >
            <OutlinedChatButton
              variant="outlined"
              icon={'material-symbols:help-outline'}
              iconSx={{
                width: 16,
                height: 16,
                marginLeft: theme.spacing(1),
              }}
              onClick={() => {
                if (!showHelpSection) {
                  handleButtonClick?.();
                  setIsConversationStarted(true); // set to true when help section is opened
                }
              }}
              sx={{
                ...theme.typography.headlineLabelMediumMedium,
                lineHeight: '19.6px',
                color: theme.palette.cmp.text20Primary,
                fontFamily: 'Graphik',
                border: `1px solid ${theme.palette.cmp.stroke60Bright}`,
                textTransform: 'none',
                padding: theme.spacing(0.875, 1.5),
                minHeight: theme.spacing(1.5),
                height: theme.spacing(4.25),
                display: 'flex',
                alignItems: 'center',
                gap: theme.spacing(0.25),
                boxShadow: 'none',
                marginLeft: theme.spacing(1),
                cursor: isLoading || isWriting ? 'not-allowed' : 'pointer',
              }}
              disabled={isLoading || isWriting}
            >
              What can I ask?
            </OutlinedChatButton>

            <DeletionModal
              header={deleteChatConversation.deleteModalHeader()}
              body={`${deleteChatConversation.deletionConfirmationMessage}`}
              open={isDeletionModalOpen}
              closeModal={handleCloseModal}
              handleClick={handleConfirmDeletion}
            />
            <OutlinedChatButton
              sx={{
                width: '192px',
                height: theme.spacing(4.25),
                ...theme.typography.headlineLabelMediumMedium,
                fontFamily: 'Graphik',
                color: theme.palette.cmp.text20Primary,
                border: `1px solid ${theme.palette.cmp.stroke60Bright}`,
                textTransform: 'none',
                marginLeft: theme.spacing(2),
                cursor: isLoading || isWriting || messages?.length <= 1 ? 'not-allowed' : 'pointer',
              }}
              onClick={() => {
                if (!isLoading && !isWriting) {
                  handleDeleteSelected();
                }
              }}
              icon={'mdi:delete-outline' as string}
              iconSx={{ width: '16px', height: '16px' }}
              disabled={isLoading || isWriting || messages?.length <= 1}
            >
              Delete conversation
            </OutlinedChatButton>
          </Stack>
        </Box>

        <Typography
          variant="labelS"
          sx={{
            width: '100%',
            textAlign: 'center',
            color: theme.palette.cmp.text35Medium,
            paddingY: theme.spacing(2),
            position: 'relative',
            zIndex: 99,
          }}
        >
          Corbis content is generated by AI. Use discretion before relying on this content in
          business decisions. Please do not enter any personal or commercially sensitive information
          into the chat.
        </Typography>
      </Stack>
    </form>
  );
}

export default ChatInput;
