'use client';

// react
import React, { ReactNode } from 'react';

// mui
import { Stack, useTheme, SxProps } from '@mui/material';

// components
import { ICardMetrics } from 'src/redux/slices/cid';

// framer-motion
import { motion } from 'framer-motion';

interface IMetricsContainer {
  children: ReactNode;
  cardMetric: ICardMetrics;
  sx?: SxProps;
}

export function MetricsContainer({ children, cardMetric, sx }: IMetricsContainer) {
  const theme = useTheme();

  return (
    <Stack
      id={cardMetric.id}
      direction={'column'}
      component={motion.div}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      sx={{
        position: 'relative',
        padding: theme.spacing(3),
        backgroundColor: theme.newPalette.surface[97],
        borderRadius: theme.spacing(2),
        transition: 'all 1s ease-in-out',
        width: '100%',
        height: 'fit-content',
        display: 'flex',
        ...sx,
      }}
    >
      {children}
    </Stack>
  );
}
