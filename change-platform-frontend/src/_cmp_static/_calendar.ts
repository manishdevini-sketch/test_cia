'use client';

import { useTheme } from '@mui/material';

export const getColorOptions = () => {
  const theme = useTheme();

  const colorOptions = [
    theme.newPalette.success[30],
    theme.newPalette.info[50],
    theme.newPalette.success[50],
    theme.newPalette.warning.yellow[50],
    theme.newPalette.error[50],
    theme.newPalette.info[20],
    theme.newPalette.error[30],
  ];

  return colorOptions;
};
