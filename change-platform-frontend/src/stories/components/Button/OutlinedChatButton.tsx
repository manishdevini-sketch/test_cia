'use client';

// react
import { ReactNode, useRef, useState } from 'react';
import { IconifyIcon } from '@iconify/react';

// mui
import {
  SxProps,
  Button,
  styled,
  ButtonProps,
  ButtonPropsSizeOverrides,
  useTheme,
  Theme,
} from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';

interface IOutlinedButton {
  children: ReactNode;
  link?: string;
  size?: ButtonPropsSizeOverrides;
  iconSx?: SxProps;
  icon?: IconifyIcon | string;
  endIcon?: IconifyIcon | string;
  sx?: SxProps<Theme>;
  disabled?: boolean;
}

const StyledOutlinedButton = styled(Button)(({ theme, size }) => ({
  textDecoration: 'none',
  display: 'flex',
  alignItems: 'center',
  textAlign: 'center',
  whiteSpace: 'nowrap',
  color: theme.newPalette.neutrals[20],
  backgroundColor: 'transparent',
  border: `${theme.spacing(0.125)} solid ${theme.newPalette.neutrals[60]}`,
  borderRadius: theme.spacing(4),
  fontSize: theme.spacing(2.25),
  lineHeight: theme.spacing(3),
  fontWeight: theme.newTypography.fontWeightMedium,
  padding: `${theme.spacing(1.5)} ${theme.spacing(2.5)}`,
  ':disabled': {
    color: theme.newPalette.neutrals[60],
    borderColor: theme.newPalette.neutrals[90],
  },
  ':hover': {
    borderColor: theme.newPalette.blue[50],
    background: theme.newPalette.blue[50],
    color: theme.newPalette.common.white,
  },
  ':active': {
    borderColor: theme.newPalette.blue[50],
    background: theme.newPalette.blue[50],
    color: theme.newPalette.common.white,
  },
  ':focus-visible': {
    outline: `${theme.spacing(0.25)} solid ${theme.newPalette.blue[50]}`,
    outlineOffset: theme.spacing(1),
  },
  ...(size === 'medium' && {
    padding: `${theme.spacing(1.25)} ${theme.spacing(2)}`,
    fontSize: theme.spacing(2),
    lineHeight: theme.spacing(2.5),
  }),
  ...(size === 'small' && {
    padding: `${theme.spacing(1)} ${theme.spacing(1.5)}`,
    fontSize: theme.spacing(1.75),
    lineHeight: theme.spacing(2.25),
  }),
}));

export const OutlinedChatButton = ({
  children,
  icon,
  endIcon,
  link,
  size = 'large',
  iconSx,
  disabled = false,
  sx,
  ...props
}: IOutlinedButton & ButtonProps) => {
  const theme = useTheme();

  const buttonElement = useRef<HTMLButtonElement>(null);
  const [showPressed, setShowPressed] = useState(false);

  const handleOnKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setShowPressed(true);
    }
  };

  const handleOnKeyUp = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      setShowPressed(false);
      buttonElement.current?.click();
    }
  };

  const commonProps = {
    disabled,
    size,
    startIcon: <Iconify icon={icon as IconifyIcon | string} sx={{ ...iconSx }} />,
    endIcon: <Iconify icon={endIcon as IconifyIcon | string} sx={{ ...iconSx }} />,
    onKeyUp: handleOnKeyUp,
    onKeyDown: handleOnKeyDown,
    ref: buttonElement,
    ...props,
  };

  if (link) {
    return (
      <Button
        href={disabled ? undefined : link}
        tabIndex={disabled ? -1 : 0}
        style={{
          textDecoration: 'none',
          cursor: disabled ? 'default' : 'pointer',
        }}
        onClick={disabled ? (e) => e.preventDefault() : undefined}
      >
        <StyledOutlinedButton
          {...commonProps}
          sx={[
            showPressed && {
              borderColor: theme.palette.action.focus,
              background: theme.palette.action.focus,
              color: theme.palette.common.white,
            },
            ...(Array.isArray(sx) ? sx : [sx]),
          ]}
        >
          {children}
        </StyledOutlinedButton>
      </Button>
    );
  }

  return (
    <StyledOutlinedButton
      {...commonProps}
      sx={[
        showPressed && {
          borderColor: theme.palette.action.focus,
          background: theme.palette.action.focus,
          color: theme.palette.common.white,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {children}
    </StyledOutlinedButton>
  );
};
