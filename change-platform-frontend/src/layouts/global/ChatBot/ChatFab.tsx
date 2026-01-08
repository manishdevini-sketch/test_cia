'use client';

// react
import React, { useEffect, useState, forwardRef, useRef } from 'react';

// utils
import { handleVisitCounter } from 'src/layouts/global/ChatBot/utils';

// @mui
import { useTheme, Stack, Box, Typography } from '@mui/material';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';

// components
import ExtendOnHoverFab from 'src/stories/components/Button/ExtendOnHoverFab';

type IChatFabProps = {
  onClick: () => void;
  hideTooltip: boolean;
};

const ChatFab = forwardRef(({ onClick, hideTooltip }: IChatFabProps, ref) => {
  const TRAINING_KEY = 'showChatTraining';
  const theme = useTheme();

  const [isTrainingTipOpen, setIsTrainingTipOpen] = useState(false);
  const hoverRef = useRef<HTMLDivElement>(null);

  const handleClick = () => {
    sessionStorage.setItem(TRAINING_KEY, 'false');
    setIsTrainingTipOpen(false);
    onClick();
    handleVisitCounter();
  };

  const handleTabClick = (e) => {
    if (e.key === 'Enter') {
      e.currentTarget.click(e);
    }
  };

  useEffect(() => {
    const showTraining = sessionStorage.getItem(TRAINING_KEY);

    if (!showTraining || showTraining === 'true') {
      setIsTrainingTipOpen(true);
    }
  });

  return (
    <Box ref={ref} sx={{ position: 'fixed', zIndex: 3 }}>
      <Box
        display={isTrainingTipOpen && !hideTooltip ? 'flex' : 'none'}
        sx={{
          position: 'fixed',
          right: `calc(${theme.spacing(4.375)} - 100vw + 100% + 13px)`, // take into account the scrollbar and move by 13 pixel
          bottom: `calc(${hoverRef.current?.clientHeight || 0}px + 88px)`, // move above FAB by 8px
          zIndex: 1500, // default of mui tooltip
        }}
      >
        <Stack
          direction={'row'}
          width={'258px'}
          boxShadow={'0px 4px 24px 4px rgba(0, 0, 0, 0.12)'}
          sx={{
            backgroundColor: theme.palette.cmp.surface97,
            overflowWrap: 'break-word',
            padding: theme.spacing(2),
            borderRadius: theme.spacing(2),
            cursor: 'pointer',
          }}
          onClick={handleClick}
        >
          <Typography variant="bodyRegularSmallCard" color="#000000" width="194px">
            Hi! I’m Corbis, your AI-powered change expert. How can I help you?
          </Typography>
          <Box
            sx={{
              position: 'absolute',
              top: '17px',
              right: '17px',
              width: 'auto',
              height: 'auto',
            }}
            tabIndex={0}
            onKeyDown={(e) => handleTabClick(e)}
            onClick={(e) => {
              e.stopPropagation();
              setIsTrainingTipOpen(false);
              sessionStorage.setItem(TRAINING_KEY, 'false');
            }}
          >
            <CloseOutlinedIcon
              sx={{
                width: '24px',
                color: '#000000',
              }}
            />
          </Box>
        </Stack>
      </Box>

      <Box
        sx={{
          display: 'inline-flex',
          position: 'fixed',
          right: theme.spacing(3),
          bottom: theme.spacing(3),
          width: theme.spacing(10),
          height: theme.spacing(10),
          backgroundColor: 'transparent',
        }}
      >
        <ExtendOnHoverFab
          ref={hoverRef}
          label="Ask Corbis"
          sx={{
            display: 'inline-flex',
            position: 'fixed',
            // substract the width of the scrollbar if present
            right: `calc(${theme.spacing(4.375)} - 100vw + 100%)`,
            bottom: '80px',
          }}
          onClick={handleClick}
        />
      </Box>
    </Box>
  );
});
ChatFab.displayName = 'ChatFab';

export default ChatFab;
