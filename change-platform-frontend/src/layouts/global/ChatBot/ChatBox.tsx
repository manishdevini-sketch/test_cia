'use client';

// react
import React, { forwardRef } from 'react';

// next
import dynamic from 'next/dynamic';

// @mui
import { useTheme, Box, Paper, alpha } from '@mui/material';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';

// components
import { OutlinedChatButton } from 'src/stories/components/Button';

type IChatBoxProps = {
  setDisplayChatModal: (boolean) => void;
};

const ChatBox = forwardRef(({ setDisplayChatModal }: IChatBoxProps, ref) => {
  const theme = useTheme();
  // can only client side render since microsoft library uses "window"
  const ChatBotApp = dynamic(
    () =>
      import('@/app/(global)/insights-dashboard/chat/ChatComponent').then(
        (mod) => mod.ChatComponent
      ),
    { ssr: false }
  );

  // eslint-disable-next-line no-console
  console.info('Corbis powered by RN virtual agent');

  return (
    <Box
      ref={ref}
      sx={{
        position: 'fixed',
        display: 'none',
        top: '0',
        left: '0',
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        backgroundColor: theme.newPalette.common.white,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        boxShadow: `0px 8px 10px 0px ${alpha(theme.palette.common.black, 0.1)}`,
        zIndex: 999,
      }}
    >
      <Paper
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-around',
          position: 'relative',
          backgroundColor: 'transparent',
        }}
      >
        <ChatBotApp />
      </Paper>
      <OutlinedChatButton
        sx={{
          width: '79px',
          height: '34px',
          position: 'absolute',
          left: { xs: 'calc(50% + 410px)', lg: 'calc(50% + 545px)', xl: 'calc(50% + 665px)' },
          top: { xl: theme.spacing(12), lg: theme.spacing(11), md: theme.spacing(11) },
          ...theme.typography.headlineLabelMediumMedium,
          color: theme.palette.cmp.text20Primary,
          border: `1px solid ${theme.palette.cmp.stroke60Bright}`,
          textTransform: 'none',
          marginLeft: '10px',
        }}
        onClick={() => {
          setDisplayChatModal(false);
        }}
      >
        Close
      </OutlinedChatButton>
    </Box>
  );
});
ChatBox.displayName = 'ChatBox';

export default ChatBox;
