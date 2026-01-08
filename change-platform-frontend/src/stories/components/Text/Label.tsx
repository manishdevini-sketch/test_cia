'use client';

// react
import React from 'react';

// mui
import { Typography, useTheme, SxProps } from '@mui/material';

export interface ILabel {
  name: string;
  isRequired?: boolean;
  sx?: SxProps;
}

const Label = ({ name, isRequired, sx }: ILabel) => {
  const theme = useTheme();
  return (
    <Typography
      sx={{
        ...theme.newTypography.caption.semibold,
        ...sx,
      }}
    >
      {name}
      {isRequired && name ? '*' : ''}
    </Typography>
  );
};

export default Label;
