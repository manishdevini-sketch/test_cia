'use client';

import React from 'react';

// mui
import { useTheme, SxProps } from '@mui/material';
import { SystemCssProperties } from '@mui/system';

// components
import { OutlinedButton } from 'src/stories/components/Button/OutlinedButton';

export interface IActionLineButton {
  title: string;
  icon?: string;
  isClicked?: boolean;
  onClick?: () => void;
  cssProps?: SystemCssProperties<object>;
  iconSx?: SxProps;
  size?: 'large' | 'medium' | 'small';
}

export const ActionLineButton = ({ title, cssProps, isClicked, ...props }: IActionLineButton) => {
  const theme = useTheme();

  const sxHasValue = cssProps !== undefined && cssProps !== null;
  const styledColor =
    sxHasValue && cssProps.color !== undefined ? cssProps.color : theme.newPalette.neutrals[30];

  const color = isClicked ? theme.newPalette.grape[40] : styledColor;

  const borderColor = isClicked ? theme.newPalette.purple[80] : theme.newPalette.surface[82];
  const backgroundColor =
    sxHasValue && cssProps.backgroundColor !== undefined
      ? cssProps.backgroundColor
      : theme.newPalette.common.white;

  return (
    <OutlinedButton
      {...props}
      sx={{
        borderRadius: theme.newPalette.cmp.cardMiddleBorderRadius,
        border: `1px solid ${borderColor}`,
        color,
        backgroundColor,
        '&:hover': {
          backgroundColor,
          color,
          border: `1px solid ${borderColor}`,
        },
        textTransform: 'none',
        ...theme.newTypography.body.regular.m,
        ...cssProps,
      }}
    >
      {title}
    </OutlinedButton>
  );
};
