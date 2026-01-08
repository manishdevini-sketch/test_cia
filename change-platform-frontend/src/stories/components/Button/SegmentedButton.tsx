'use client';

// react
import { IconifyIcon } from '@iconify/react';

// mui
import { Stack, SxProps, useTheme, Theme } from '@mui/material';

// custom components
import { FilledButton } from 'src/stories/components/Button';

export interface ISegmentedButton {
  titles: string[];
  links?: string[];
  icon?: string | IconifyIcon;
  activeIndex?: number;
  handleClick?: (index: number) => void;
  isDisabled?: boolean;
  surface?: boolean;
  size?: 'small' | 'medium';
  activeButtonSx?: SxProps;
  inactiveButtonSx?: SxProps;
  isSGViewByButton?: boolean;
}

export const activeButtonStyle = (theme: Theme) => ({
  color: theme.newPalette.common.white,
  backgroundColor: theme.newPalette.blue[50],
  '&:focus-visible': {
    outline: `2px solid ${theme.newPalette.blue[40]}`,
    outlineOffset: 0,
    border: `2px solid ${theme.newPalette.common.white}`,
  },
  '&:disabled': {
    color: theme.newPalette.texts[60],
    backgroundColor: theme.newPalette.surface[92],
  },
});

export const inactiveButtonStyle = (theme: Theme) => ({
  color: theme.newPalette.texts[20],
  backgroundColor: 'transparent',
  '&:hover': {
    color: theme.newPalette.texts[20],
    backgroundColor: theme.newPalette.surface[92],
  },
  '&:focus-visible': {
    outline: 'transparent',
    outlineOffset: 0,
    border: `2px solid ${theme.newPalette.blue[50]}`,
  },
  '&:disabled': {
    color: theme.newPalette.texts[60],
    backgroundColor: theme.newPalette.common.white,
  },
});

export function SegmentedButton({
  links,
  titles,
  icon,
  activeIndex,
  handleClick,
  isDisabled,
  surface,
  size,
  activeButtonSx,
  inactiveButtonSx,
  isSGViewByButton,
}: ISegmentedButton) {
  const theme = useTheme();

  const activeStyle = activeButtonSx ?? activeButtonStyle(theme);
  const inactiveStyle = inactiveButtonSx ?? inactiveButtonStyle(theme);

  // limit buttons to 5
  const maxButtons = 5;
  const maxTitles = titles.slice(0, maxButtons);
  const maxLinks = links?.slice(0, maxButtons);

  return (
    <Stack
      direction="row"
      spacing={size === 'small' ? theme.spacing(1) : theme.spacing(1)}
      sx={{
        backgroundColor: 'transparent',
        borderRadius: theme.spacing(5.75),
        p: theme.spacing(0.5),
        border: surface ? `1px solid ${theme.newPalette.neutrals[20]}` : 'none',
      }}
    >
      {maxTitles.map((title, index) => (
        <FilledButton
          key={`dark-button-${title}`}
          link={maxLinks?.[index]}
          icon={icon}
          size="small"
          sx={{
            ...(activeIndex === index ? activeStyle : inactiveStyle),
            p: size === 'small' ? theme.spacing(0.5, 1.5) : theme.spacing(1, 1),
            borderRadius: theme.spacing(3.5),
            '& .MuiButton-startIcon': {
              mr: theme.spacing(0.5),
              ml: 0,
            },
            '& .MuiButton-startIcon>*:nth-of-type(1)': {
              fontSize: size === 'small' ? theme.spacing(1.5) : theme.spacing(2),
            },
            '& .MuiButton-endIcon': {
              m: 0,
            },
            ...theme.newTypography.label.regular.s,
            fontWeight: theme.typography.fontWeightRegular,
          }}
          onClick={() => handleClick?.(index)}
          disabled={isDisabled}
          isSGViewByButton={isSGViewByButton}
        >
          {title}
        </FilledButton>
      ))}
    </Stack>
  );
}

export default SegmentedButton;
