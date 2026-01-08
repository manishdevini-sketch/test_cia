'use client';

// react
import React from 'react';

// mui
import { useTheme, Stack, useMediaQuery } from '@mui/material';

// components
import { OutlinedButton } from '@/stories/components/Button';

export interface SuggestedChatTopicsProps {
  suggestedChatTopics?: Array<string>;
  handleTopicClick?: (suggestedChatTopic: string) => void;
  isResponseDisabled?: boolean;
}

const SuggestedChatTopics = ({
  suggestedChatTopics,
  handleTopicClick,
  isResponseDisabled,
}: SuggestedChatTopicsProps) => {
  const theme = useTheme();

  const isXLUp = useMediaQuery(theme.breakpoints.up('xl'));

  return (
    <Stack
      direction={'row'}
      flexWrap={'wrap'}
      gap={isXLUp ? 2 : 1.5}
      sx={{
        width: '100%',
        paddingTop: isXLUp ? theme.spacing(4) : 3.5,
        paddingBottom: isXLUp ? theme.spacing(4) : 3.5,
      }}
    >
      {suggestedChatTopics?.map((suggestedChatTopic) => (
        <OutlinedButton
          key={suggestedChatTopic}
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
          }}
          onClick={() => {
            if (handleTopicClick) handleTopicClick(suggestedChatTopic);
          }}
          disabled={isResponseDisabled}
        >
          {suggestedChatTopic}
        </OutlinedButton>
      ))}
    </Stack>
  );
};

export default SuggestedChatTopics;
