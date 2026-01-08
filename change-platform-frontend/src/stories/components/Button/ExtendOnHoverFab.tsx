'use client';

import React, { forwardRef } from 'react';

// mui
import { Box, Typography, SxProps, useTheme, alpha } from '@mui/material';

import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';

interface ExtendOnHoverFabProps {
  /**
   * Button contents
   */
  label: string;
  /**
   * Optional click handler
   */
  onClick?: () => void;
  sx: SxProps;
}

/**
 * Primary UI component for user interaction
 */
const ExtendOnHoverFab = forwardRef(({ label, onClick, sx }: ExtendOnHoverFabProps, ref) => {
  const theme = useTheme();
  const handleTabClick = (e) => {
    if (e.key === 'Enter') {
      e.currentTarget.click();
    }
  };

  return (
    <Box
      ref={ref}
      onClick={onClick}
      tabIndex={0}
      onKeyDown={(e) => handleTabClick(e)}
      sx={{
        backgroundColor: () => alpha(theme.palette.cmp.primary50, 0.05),
        color: 'white',
        textDecoration: 'none',
        borderRadius: '60px',
        alignItems: 'center',
        overflow: 'hidden',
        height: theme.spacing(10),
        width: 'auto',
        maxWidth:
          theme.spacing(
            10
          ) /** I'm animating max-width because width needs to be auto, and auto can't be animated * */,
        padding: theme.spacing(2),
        transition: 'max-width 0.5s',
        WebkitTransition: 'max-width 0.5s',
        '&:hover': {
          maxWidth: theme.spacing(25),
          textDecoration: 'none',
        },
        '&:focus-visible': {
          outline: `2px solid ${theme.palette.cmp.primary50}`,
          outlineOffset: '-10px',
        },
        cursor: 'pointer',
        ...sx,
      }}
    >
      <Box
        sx={{
          display: 'inline-flex',
          position: 'relative',
          backgroundColor: theme.palette.cmp.primary50,
          color: 'white',
          textDecoration: 'none',
          borderRadius: '60px',
          height: theme.spacing(6),
          alignItems: 'center',
          justifyContent: 'flex-end',
          overflow: 'hidden',
          width: 'auto',
          maxWidth:
            theme.spacing(
              6
            ) /** I'm animating max-width because width needs to be auto, and auto can't be animated * */,
          transition: 'max-width 0.5s',
          WebkitTransition: 'max-width 0.5s',
          '&:hover': {
            maxWidth: theme.spacing(25),
            backgroundColor: theme.newPalette.blue[40],
            textDecoration: 'none',
          },
          '&:active': {
            backgroundColor: theme.newPalette.blue[30],
          },
        }}
      >
        <Typography
          variant="labelChatButton"
          sx={{
            whiteSpace: 'nowrap',
            marginLeft: '14px',
            marginRight: '4px',
            alignItems: 'center',
            marginTop: '2px',
            color: theme.palette.common.white,
          }}
        >
          {label}
        </Typography>
        <ForumOutlinedIcon
          sx={{
            width: '40px',
            height: '40px',
            marginRight: '5px',
            padding: '0px 8px',
            display: 'flex',
            alignItems: 'center',
          }}
        />
      </Box>
    </Box>
  );
});

ExtendOnHoverFab.displayName = 'ExtendOnHoverFab';

export default ExtendOnHoverFab;
