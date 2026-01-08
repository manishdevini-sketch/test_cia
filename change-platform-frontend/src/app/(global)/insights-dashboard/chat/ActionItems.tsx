'use client';

import { useState } from 'react';
import { Grid, Stack, useTheme } from '@mui/material';

import { UIActionItemProps } from 'src/@types/paretosChat';
import ClickableCard from 'src/stories/components/Card/ClickableCard';
// import useParetosChat from 'src/hooks/useParetosChat';
import useVAChat from 'src/hooks/useVAChat';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

export interface ActionItemsProps {
  actions?: UIActionItemProps[];
  onClick?: (prompt: string) => void;
}

export const ActionItems = ({ actions, onClick }: ActionItemsProps) => {
  const theme = useTheme();
  const appInsightSessionData = useSelector((state: TRootState) => state.sessionAppInsight);
  const { sessionId } = appInsightSessionData.appInsightSession;
  const { isLoading, isWriting } = useVAChat(sessionId);

  if (!actions || actions.length === 0) {
    return null;
  }

  const onCardClick = (index: number) => {
    if (!isLoading && !isWriting) {
      onClick?.(actions[index].text);
    }
  };

  return (
    <Stack
      sx={{ overflowX: 'hidden', marginTop: theme.spacing(2), marginBottom: theme.spacing(4) }}
    >
      <Grid container spacing={theme.spacing(1.25)} alignItems="stretch">
        {actions.map((action, index) => (
          <Grid
            item
            xs={12}
            sm={6}
            md={4} // Adjusted for 3 items per row
            key={index}
            sx={{
              display: 'flex', // Make each Grid item a flex container
            }}
          >
            <ClickableCard
              cardData={{
                title: action.title,
                description: action.text,
                bodyPillText: action.recommended ? 'Recommended' : undefined,
              }}
              onClick={() => onCardClick(index)}
              sx={{
                width: '100%', // Ensure the card fills the container horizontally
                height: '100%', // Ensure the card fills the container vertically
              }}
            />
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
};

export default ActionItems;
