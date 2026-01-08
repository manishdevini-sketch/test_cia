'use client';

// react
import React from 'react';

// mui
import { Stack, useTheme } from '@mui/material';

interface IMetricsChartTitle {
  title?: string;
}

export function MetricsChartTitle({ title }: IMetricsChartTitle) {
  const theme = useTheme();

  return (
    <Stack
      direction={'column'}
      sx={{
        ...theme.vaTypography.title.h2.regular,
      }}
    >
      {title}
    </Stack>
  );
}
