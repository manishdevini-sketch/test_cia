// react
import { ReactNode } from 'react';
import { IconifyIcon } from '@iconify/react';

// mui
import { SxProps, Button, styled, ButtonProps, useTheme, Typography } from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';
import { OptionalHrefLink } from 'src/stories/components/Button/OptionalHrefLink';

interface ARoundedButton {
  children?: ReactNode;
  link?: string;
  icon?: IconifyIcon | string;
  endIcon?: IconifyIcon | string;
  text?: string;
  handleClick?: () => void;
  iconStyle?: SxProps;
  iconPosition?: string;
  containsResultCount?: boolean;
}

const StyledRoundedButton = styled(Button)(({ theme }) => ({
  display: 'flex',
  color: theme.newPalette.neutrals[30],
  backgroundColor: 'transparent',
  border: `2px solid ${theme.newPalette.neutrals[30]}`,
  borderRadius: theme.spacing(4),
  padding: '10px 16px',
  ...theme.newTypography.label.medium.l,
  ':disabled': {
    color: theme.newPalette.neutrals[40],
    border: `2px solid ${theme.newPalette.neutrals[40]}`,
  },
  ':hover': {
    border: `2px solid ${theme.newPalette.neutrals[50]}`,
    backgroundColor: theme.newPalette.neutrals[30],
    color: theme.newPalette.common.white,
  },
  ':focus-visible': {
    outline: `2px solid ${theme.newPalette.action.focus}`,
    outlineOffset: '8px',
  },
}));

export const RoundedButton = ({
  text,
  children,
  icon,
  endIcon,
  link,
  handleClick,
  iconStyle,
  iconPosition = 'left',
  containsResultCount = false,
  sx,
  ...props
}: ARoundedButton & ButtonProps) => {
  const theme = useTheme();

  return (
    <OptionalHrefLink href={link}>
      <StyledRoundedButton
        disableRipple
        onClick={handleClick}
        sx={{
          flexDirection: iconPosition === 'right' ? 'row-reverse' : 'row',
          ...sx,
        }}
        {...props}
      >
        {typeof text === 'string'
          ? text.split(' ').map((word, index) => {
              const isNumber = !Number.isNaN(Number(word));
              return (
                <Typography
                  key={index}
                  style={{
                    fontWeight: isNumber && containsResultCount ? 'bold' : 'normal',
                    margin: '0 2px',
                  }}
                >
                  {word}
                </Typography>
              );
            })
          : text}
        {icon && (
          <Iconify
            icon={icon}
            sx={{
              fontSize: theme.newTypography.label.medium.xl.fontSize,
              transition: 'transform 0.3s',
              transformOrigin: 'center',
              marginLeft: iconPosition === 'left' ? 2 : 0,
              marginRight: iconPosition === 'left' ? 0 : 2,
              ...iconStyle,
            }}
          />
        )}
        {children}
      </StyledRoundedButton>
    </OptionalHrefLink>
  );
};
