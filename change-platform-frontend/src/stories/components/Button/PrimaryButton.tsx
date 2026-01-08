import React from 'react';

// mui
import { styled, Button } from '@mui/material';
import { borderBottom } from '@mui/system';

export interface IPrimaryButton {
  variant: 'primary' | 'outline' | 'text';
  size?: 'small' | 'medium' | 'large';
  onClick: () => void;
  disabled?: boolean;
  children?: React.ReactNode;
}

const TextButton = styled(Button)<{ size: 'small' | 'medium' | 'large' }>(({ theme, size }) => ({
  color: theme.newPalette.common.black,
  backgroundColor: 'transparent',
  borderRadius: '100px',
  padding:
    size === 'large'
      ? theme.spacing(1.5, 2.5)
      : size === 'medium'
        ? theme.spacing(1.25, 2)
        : theme.spacing(0.875, 1.5),
  ...(size === 'large'
    ? theme.newTypography.button.l
    : size === 'medium'
      ? theme.newTypography.button.m
      : theme.newTypography.button.s),
  '&:focus': {
    outline: `2px solid ${theme.newPalette.blue[50]}`,
    outlineOffset: '2px',
    textDecoration: 'underline',
    textDecorationColor: theme.newPalette.common.black,
    textUnderlineOffset: '4px',
    textDecorationThickness: '2px',
  },
  '&:hover': {
    textDecoration: 'underline',
    backgroundColor: 'transparent',
    color: theme.newPalette.blue[50],
    textUnderlineOffset: '4px',
    textDecorationThickness: '2px',
  },
  '&:active': {
    backgroundColor: 'transparent',
    color: 'black',
  },
}));

const PrimaryButton = ({
  variant,
  size = 'medium',
  onClick,
  disabled,
  children,
}: IPrimaryButton) => (
  <>
    {variant === 'primary' && <p>Primary</p>}
    {variant === 'outline' && <p>Outline</p>}
    {variant === 'text' && (
      <TextButton size={size} onClick={onClick} disabled={disabled} disableRipple>
        {children}
      </TextButton>
    )}
  </>
);

export default PrimaryButton;
