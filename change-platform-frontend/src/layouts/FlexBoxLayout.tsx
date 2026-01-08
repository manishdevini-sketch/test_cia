// react
import React from 'react';

// @mui
import { Box, BoxProps, SxProps } from '@mui/material';

interface IProps extends BoxProps {
  children: React.ReactNode;
  sx?: SxProps;
}

function FlexBoxLayout({ children, sx, ...rest }: IProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        ...sx,
      }}
      {...rest}
    >
      {children}
    </Box>
  );
}

export default FlexBoxLayout;
