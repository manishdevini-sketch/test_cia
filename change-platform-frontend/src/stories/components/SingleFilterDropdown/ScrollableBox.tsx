'use client';

// mui
import { Box, useTheme } from '@mui/material';

const ScrollableBox = ({ children, sx, scrollSx = {} }) => {
  const theme = useTheme();
  return (
    <Box
      sx={{
        height: '468px',
        backgroundColor: theme.newPalette.common.white,
        borderRadius: theme.shape.borderRadius / 8,
        ...sx,
      }}
    >
      <Box
        sx={{
          height: 'inherit',
          maxHeight: 'inherit',
          scrollbarColor: 'inherit',
          ...scrollSx,
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

export default ScrollableBox;
