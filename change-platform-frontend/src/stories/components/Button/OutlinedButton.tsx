'use client';

// react
import { ReactNode, useEffect, useRef, useState } from 'react';
import { IconifyIcon } from '@iconify/react';

// next
import { useRouter } from 'next/navigation';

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

export interface IOutlinedButton {
  children?: ReactNode;
  link?: string;
  size?: ButtonPropsSizeOverrides;
  iconSx?: SxProps;
  icon?: IconifyIcon | string;
  endIcon?: IconifyIcon | string;
  sx?: SxProps<Theme>;
  disabled?: boolean;
  target?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  hovered?: boolean;
  pressed?: boolean;
  focused?: boolean;
  formatText?: boolean;
}

const StyledOutlinedButton = styled(Button)(({ theme, size }) => ({
  textTransform: 'none',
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
  padding: theme.spacing(1.5, 3.5),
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
    padding: theme.spacing(1.25, 2),
    fontSize: theme.spacing(2),
    lineHeight: theme.spacing(2.5),
  }),
  ...(size === 'small' && {
    padding: theme.spacing(0.835, 1.667),
    fontSize: theme.spacing(1.75),
    lineHeight: theme.spacing(2.25),
  }),
}));

export const OutlinedButton = ({
  children,
  icon,
  endIcon,
  link,
  size = 'large',
  iconSx,
  disabled = false,
  sx,
  target,
  onClick,
  hovered = false,
  pressed = false,
  focused = false,
  formatText = true,
  ...props
}: IOutlinedButton & ButtonProps) => {
  const theme = useTheme();
  const router = useRouter();
  const buttonElement = useRef<HTMLButtonElement>(null);
  const [showPressed, setShowPressed] = useState(false);
  const customStyle = (hovered || pressed) && {
    backgroundColor: theme.newPalette.blue[50],
    color: theme.newPalette.common.white,
    borderColor: theme.newPalette.blue[50],
  };
  const formattedChildren =
    typeof children === 'string'
      ? children.charAt(0).toUpperCase() + children.slice(1).toLowerCase()
      : children;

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

  const handleClick = (e) => {
    // Allow custom onClick function
    if (onClick) {
      onClick(e);
    }
    if (link) {
      if (target === '_blank') {
        window.open(link, '_blank');
      } else {
        try {
          const targetElement = document.querySelector(link);
          const navbarElement = document.querySelector('#SubNavbar');
          if (targetElement) {
            const elementRect = targetElement.getBoundingClientRect();
            const navbarHeight = navbarElement?.getBoundingClientRect()?.height || 0;
            const elementTop = elementRect.top + window.scrollY;

            window.scroll({
              top: elementTop - navbarHeight,
              behavior: 'smooth',
            });
          } else {
            // eslint-disable-next-line no-console
            console.error('Target element not found:', link);
          }
        } catch (error) {
          // eslint-disable-next-line no-console
          console.error('Scroll error:', error);
          router.push(link, { scroll: false }); // Ensure smooth scrolling on page load
        }
      }
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const hash = window.location.hash;
      if (hash) {
        const targetElement = document.querySelector(hash);
        if (targetElement) {
          const elementRect = targetElement.getBoundingClientRect();
          const navbarHeight =
            document.querySelector('#SubNavbar')?.getBoundingClientRect()?.height || 0;
          const elementTop = elementRect.top + window.scrollY;

          window.scroll({
            top: elementTop - navbarHeight,
            behavior: 'smooth',
          });
        }
      }
    };

    handleScroll();

    // Listen for changes to the URL hash
    window.addEventListener('hashchange', handleScroll);

    return () => {
      window.removeEventListener('hashchange', handleScroll);
    };
  }, []);

  return (
    <StyledOutlinedButton
      {...commonProps}
      onClick={handleClick}
      disabled={disabled}
      sx={[
        showPressed && {
          borderColor: theme.newPalette.blue[50],
          background: theme.newPalette.blue[50],
          color: theme.newPalette.common.white,
        },
        focused && {
          outline: `${theme.spacing(0.25)} solid ${theme.newPalette.blue[50]}`,
          outlineOffset: theme.spacing(0.75),
        },
        customStyle,
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {!formatText ? children : formattedChildren}
    </StyledOutlinedButton>
  );
};
