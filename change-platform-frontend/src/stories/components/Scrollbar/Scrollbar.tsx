'use client';

import SimpleBarReact, { Props as ScrollbarProps } from 'simplebar-react';
// @mui
import { Box, alpha, SxProps, styled, useTheme } from '@mui/material';

// ----------------------------------------------------------------------

const RootStyle = styled('div')(() => ({
  flexGrow: 1,
  height: '100%',
  overflow: 'hidden',
}));

// ----------------------------------------------------------------------

interface Props extends ScrollbarProps {
  sx?: SxProps;
  thumbColor?: string;
  thumbHeight?: string;
  children?: React.ReactNode;
}

export default function Scrollbar({ children, sx, thumbColor, thumbHeight, ...other }: Props) {
  const theme = useTheme();
  const scrollThumbColor = thumbColor || alpha(theme.newPalette.grey[50], 0.48);

  const SimpleBarStyle = styled(SimpleBarReact)(() => ({
    maxHeight: '100%',
    '& .simplebar-scrollbar': {
      '&:before': {
        backgroundColor: scrollThumbColor,
        height: thumbHeight,
      },
      '&.simplebar-visible:before': {
        opacity: 1,
      },
    },
    '& .simplebar-track.simplebar-vertical': {
      width: 10,
    },
    '& .simplebar-track.simplebar-horizontal .simplebar-scrollbar': {
      height: 6,
    },
    '& .simplebar-mask': {
      zIndex: 'inherit',
    },
  }));

  const userAgent = typeof navigator === 'undefined' ? 'SSR' : navigator.userAgent;

  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);

  if (isMobile) {
    return (
      <Box sx={{ overflowX: 'auto', ...sx }} {...other}>
        {children}
      </Box>
    );
  }

  return (
    <RootStyle>
      <SimpleBarStyle clickOnTrack={false} sx={sx} {...other}>
        {children}
      </SimpleBarStyle>
    </RootStyle>
  );
}
