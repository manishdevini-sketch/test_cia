'use client';

// react
import { ReactNode, useRef, useState } from 'react';
import { IconifyIcon } from '@iconify/react';

// next
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// mui
import {
  Button,
  ButtonProps,
  SxProps,
  styled,
  ButtonPropsSizeOverrides,
  useTheme,
  Theme,
} from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';

interface IFilledButton {
  link?: string;
  externalLink?: string;
  icon?: IconifyIcon | string;
  endIcon?: IconifyIcon | string;
  children: ReactNode;
  disabled?: boolean;
  iconSx?: SxProps;
  size?: ButtonPropsSizeOverrides;
  sx?: SxProps<Theme>;
  hovered?: boolean;
  pressed?: boolean;
  focused?: boolean;
  isSGViewByButton?: boolean;
}

const StyledFilledButton = styled(Button)(({ theme, size }) => ({
  textTransform: 'none',
  textDecoration: 'none',
  display: 'flex',
  alignItems: 'center',
  color: theme.newPalette.common.white,
  backgroundColor: theme.newPalette.neutrals[20],
  borderRadius: theme.spacing(12.5),
  fontWeight: theme.newTypography.fontWeightMedium,
  fontSize: theme.spacing(2.25),
  lineHeight: theme.spacing(3),
  padding: theme.spacing(1.5, 3.5),
  outline: 'none',
  ':hover': {
    background: theme.newPalette.blue[50],
  },
  ':active': {
    background: theme.newPalette.blue[50],
  },
  ':disabled': {
    color: theme.newPalette.neutrals[60],
    background: theme.newPalette.surface[96],
    fontWeight: theme.newTypography.fontWeightRegular
  },
  ':focus-visible': {
    outline: `${theme.spacing(0.25)} solid ${theme.newPalette.blue[50]}`,
    outlineOffset: theme.spacing(1),
  },
  ...(size === 'medium' && {
    padding: theme.spacing(1.25, 2),
    fontSize: theme.spacing(2),
    lineHeight: theme.spacing(2.5),
  }),
  ...(size === 'small' && {
    padding: theme.spacing(1.0, 1.795),
    fontSize: theme.spacing(1.75),
    lineHeight: theme.spacing(2.25),
  }),
}));

export const FilledButton = ({
  link,
  externalLink,
  children,
  icon,
  endIcon,
  disabled,
  iconSx,
  size = 'large',
  hovered = false,
  pressed = false,
  focused = false,
  isSGViewByButton = false,
  sx,
  ...props
}: IFilledButton & ButtonProps) => {
  const theme = useTheme();
  const router = useRouter();

  const buttonElement = useRef<HTMLButtonElement>(null);
  const [showPressed, setShowPressed] = useState(pressed);
  const backgroundStyle = (hovered || pressed) && {
    backgroundColor: theme.newPalette.blue[50],
  };
  const formattedChildren =
    typeof children === 'string'
      ? isSGViewByButton
        ? children
        : children.charAt(0).toUpperCase() + children.slice(1).toLowerCase()
      : children;

  const handleExternalLinkClick = (e) => {
    if (props.onClick) {
      props.onClick(e);
    }
    e.preventDefault();
    router.push(externalLink ?? '#');
  };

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

  if (link && !disabled) {
    return (
      <Link
        tabIndex={-1}
        href={link}
        style={{ textDecoration: 'none', cursor: disabled ? 'default' : 'pointer' }}
        passHref
      >
        <StyledFilledButton
          {...commonProps}
          sx={[
            showPressed && { backgroundColor: theme.newPalette.blue[50] },
            focused && {
              outline: `${theme.spacing(0.25)} solid ${theme.newPalette.blue[50]}`,
              outlineOffset: theme.spacing(0.75),
            },
            backgroundStyle,
            ...(Array.isArray(sx) ? sx : [sx]),
          ]}
        >
          {formattedChildren}
        </StyledFilledButton>
      </Link>
    );
  }

  if (externalLink) {
    return (
      <StyledFilledButton
        role="link"
        {...commonProps}
        onClick={handleExternalLinkClick}
        sx={[
          showPressed && { backgroundColor: theme.newPalette.blue[50] },
          focused && {
            outline: `${theme.spacing(0.25)} solid ${theme.newPalette.blue[50]}`,
            outlineOffset: theme.spacing(0.75),
          },
          backgroundStyle,
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        {formattedChildren}
      </StyledFilledButton>
    );
  }

  return (
    <StyledFilledButton
      {...commonProps}
      sx={[
        showPressed && { backgroundColor: theme.newPalette.blue[50] },
        focused && {
          outline: `${theme.spacing(0.25)} solid ${theme.newPalette.blue[50]}`,
          outlineOffset: theme.spacing(0.75),
        },
        backgroundStyle,
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {formattedChildren}
    </StyledFilledButton>
  );
};
