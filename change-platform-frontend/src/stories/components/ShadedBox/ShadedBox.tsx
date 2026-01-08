'use client';

// react
import React, { ReactNode } from 'react';

// mui
import { Typography, Box, useTheme } from '@mui/material';

export interface IShadedBox {
  text: string;
  icon: ReactNode;
  backgroundColor?: string;
}

export const ShadedBox = ({ text, icon, backgroundColor }: IShadedBox) => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        padding: theme.spacing(2),
        gap: theme.spacing(1.875),
        width: 'fit-content',
        background: backgroundColor || theme.newPalette.surface[96],
        borderRadius: theme.spacing(1.5),
      }}
    >
      {icon}
      <Typography
        sx={{
          ...theme.newTypography.body.regular.m,
          color: theme.newPalette.grey[30],
          width: 'auto',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {text}
      </Typography>
    </Box>
  );
};
