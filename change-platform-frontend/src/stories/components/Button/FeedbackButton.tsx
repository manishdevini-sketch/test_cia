'use client';

import { useState } from 'react';

// mui
import { Grid, SxProps, useTheme } from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';
import { FEEDBACK_TYPES } from 'src/@types/paretosChat';

export interface IFeedbackButton {
  icon: string;
  clickedIcon: string;
  isClicked?: boolean;
  onClick?: () => void;
  isResponseDisabled?: boolean;
}

type FeedbackType = (typeof FEEDBACK_TYPES)[keyof typeof FEEDBACK_TYPES];

export const FeedbackButton = ({
  icon,
  clickedIcon,
  isClicked,
  onClick,
  isResponseDisabled,
}: IFeedbackButton) => {
  const theme = useTheme();
  const [inHoverState, setInHoverState] = useState<boolean>(false);
  const onMouseEnter = () => {
    if (!isResponseDisabled) setInHoverState(true);
  };
  const onMouseLeave = () => {
    if (!isResponseDisabled) setInHoverState(false);
  };

  return (
    <Iconify
      tabIndex={isResponseDisabled ? -1 : 0}
      icon={isClicked || inHoverState ? clickedIcon : icon}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      sx={{
        width: 16,
        height: 16,
        color: isClicked ? theme.newPalette.blue[50] : theme.newPalette.neutrals[30],
        '&:hover': {
          cursor: !isResponseDisabled ? 'pointer' : undefined,
          color: !isResponseDisabled ? theme.newPalette.blue[50] : undefined,
        },
        '&:focus-visible': !isResponseDisabled
          ? {
              outlineOffset: theme.spacing(0.5),
              outline: `2px solid ${theme.newPalette.blue[50]}`,
              borderRadius: theme.shape.borderRadius,
            }
          : {},
        '&:active': {
          color: !isResponseDisabled ? theme.newPalette.blue[40] : undefined,
        },
        outline: 'none',
      }}
      onKeyDown={(e) => {
        if (onClick !== undefined && e.key === 'Enter') onClick();
      }}
      onClick={!isResponseDisabled ? onClick : undefined}
    />
  );
};

export interface IFeedbackButtonForm {
  sx?: SxProps;
  handleFeedback: (
    feedbackType: FeedbackType,
    messageIndex: number | undefined,
    questionId?: string | undefined
  ) => void;
  messageIndex: number | undefined;
  questionId?: string | undefined;
  isResponseDisabled?: boolean;
}

export const FeedbackButtonForm = ({
  sx,
  handleFeedback,
  messageIndex,
  questionId,
  isResponseDisabled,
}: IFeedbackButtonForm) => {
  const [clickedIndex, setClickedIndex] = useState<number | undefined>(undefined);

  const handleThumbsUp = () => {
    setClickedIndex((prevClicked) => (prevClicked === 0 ? undefined : 0));
    handleFeedback(FEEDBACK_TYPES.THUMBS_UP, messageIndex, questionId);
  };

  const handleThumbsDown = () => {
    setClickedIndex((prevClicked) => (prevClicked === 1 ? undefined : 1));
    handleFeedback(FEEDBACK_TYPES.THUMBS_DOWN, messageIndex, questionId);
  };

  return (
    <Grid container gap={1.5} sx={{ ...sx }}>
      <FeedbackButton
        isClicked={clickedIndex === 0}
        icon={'mdi:thumbs-up-outline'}
        clickedIcon={'mdi:thumbs-up'}
        onClick={handleThumbsUp}
        isResponseDisabled={isResponseDisabled}
      />
      <FeedbackButton
        isClicked={clickedIndex === 1}
        icon={'mdi:thumbs-down-outline'}
        clickedIcon={'mdi:thumbs-down'}
        onClick={handleThumbsDown}
        isResponseDisabled={isResponseDisabled}
      />
    </Grid>
  );
};
