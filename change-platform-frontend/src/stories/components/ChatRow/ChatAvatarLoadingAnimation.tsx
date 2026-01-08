'use client';

// mui
import { Stack, useTheme, Avatar } from '@mui/material';

// React
import { useState } from 'react';
import useVAChat from 'src/hooks/useVAChat';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

export default function ChatAvatarLoadingAnimation({ isLoadingElement }) {
  const theme = useTheme();
  const appInsightSessionData = useSelector((state: TRootState) => state.sessionAppInsight);
  const { sessionId } = appInsightSessionData.appInsightSession;
  const { isLoading, isWriting } = useVAChat(sessionId);

  return (
    <Stack
      tabIndex={0}
      sx={{
        height: '64px',
        width: '64px',
        '&:focus-visible': {
          outline: `2px solid ${theme.palette.action.focus}`,
          outlineOffset: '5px',
          borderRadius: '50%',
        },
      }}
    >
      <Stack sx={{ width: '64px', height: '64px' }}>&nbsp;</Stack>
      {!isLoadingElement && (
        <Avatar
          sx={{
            width: '64px',
            height: '64px',
            position: 'relative',
            top: '-26px',
            zIndex: 0, // Ensures this Avatar is at the base layer
          }}
          src="/assets/chat/corbis_avatar.jpg"
        />
      )}
      {isLoadingElement && !(isLoading || isWriting) && (
        <Avatar
          sx={{
            width: isLoadingElement && (isWriting || isLoading) ? '54px' : '64px',
            height: isLoadingElement && (isWriting || isLoading) ? '54px' : '64px',
            position: 'relative',
            top: '-26px',
            zIndex: 0, // Ensures this Avatar is at the base layer
          }}
          src="/assets/chat/corbis_avatar.jpg"
        />
      )}
      {isLoadingElement && (isLoading || isWriting) && (
        <Stack
          sx={{
            position: 'relative',
            height: '84px',
            width: '84px',
            top: '-26px',
            left: '-15px',
          }}
        >
          <Avatar
            sx={{ zIndex: 0, width: '84px', height: '84px', padding: '5px' }}
            src="/assets/chat/corbis-thinking.gif"
            alt="loading..."
          />
        </Stack>
      )}
    </Stack>
  );
}
