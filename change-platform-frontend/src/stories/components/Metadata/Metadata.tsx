'use client';

import Head from 'next/head';
import { forwardRef, ReactNode } from 'react';

// @mui
import { Box, BoxProps, SxProps, styled } from '@mui/material';

// ----------------------------------------------------------------------

const RootStyle = styled(Box)(({ theme }) => ({
  minHeight: '100%',
  paddingTop: theme.spacing(16.5),
}));

// ----------------------------------------------------------------------

interface Props extends BoxProps {
  children: ReactNode;
  meta?: ReactNode;
  title: string;
  sx?: SxProps;
}

const Metadata = forwardRef<HTMLDivElement, Props>(
  ({ children, title = '', meta, sx, ...other }, ref) => (
    <Box>
      <Head>
        <title>{`${title}`}</title>
        {meta}
      </Head>

      <RootStyle ref={ref} {...other} sx={sx}>
        {children}
      </RootStyle>
    </Box>
  )
);

Metadata.displayName = 'metadata';

export default Metadata;
