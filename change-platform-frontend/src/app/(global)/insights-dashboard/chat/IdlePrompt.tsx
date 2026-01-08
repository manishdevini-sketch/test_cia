'use client';

// react
import { useState } from 'react';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

// mui
import { Grid, useTheme, Stack } from '@mui/material';

// markdown rendering
import ReactMarkdown from 'react-markdown';

// components
import { SelectableActionLineButton } from 'src/stories/components/Button';
import { IActionLineButton } from 'src/stories/components/Button/ActionLineButton';

// mock
import { defaultIdlePromptOptions, idlePromptMessage } from 'src/_cmp_static';

// utils
import { formatMessageWithLineBreak } from 'src/utils/formatChatMessage';
import useVAChat from 'src/hooks/useVAChat';

interface IExtendedActionLineButton extends IActionLineButton {
  prompt: string;
}

export interface IdlePromptProps {
  options?: IExtendedActionLineButton[];
  onClick?: (prompt: string) => void;
}

export const IdlePrompt = ({ options = defaultIdlePromptOptions, onClick }: IdlePromptProps) => {
  const theme = useTheme();
  const appInsightSessionData = useSelector((state: TRootState) => state.sessionAppInsight);
  const { sessionId } = appInsightSessionData.appInsightSession;
  const { isLoading, isWriting } = useVAChat(sessionId);

  return (
    <Stack sx={{ marginTop: theme.spacing(4) }}>
      <ReactMarkdown>{formatMessageWithLineBreak(idlePromptMessage)}</ReactMarkdown>
      <Grid container gap={1.25} sx={{ paddingTop: theme.spacing(2) }}>
        <SelectableActionLineButton
          actionLineButtons={options.map((cardData) => ({
            ...cardData,
            onClick: () => {
              if (!isLoading && !isWriting) {
                onClick?.(cardData.prompt);
              }
            },
          }))}
        />
      </Grid>
    </Stack>
  );
};

export default IdlePrompt;
