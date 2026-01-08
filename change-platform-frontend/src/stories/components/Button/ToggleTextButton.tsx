// react
import { IconifyIcon } from '@iconify/react';

// mui
import { Stack, SxProps, useTheme, StackProps } from '@mui/material';

// custom components
import { FilledButton } from 'src/stories/components/Button';
import {
  activeButtonStyle,
  inactiveButtonStyle,
} from 'src/stories/components/Button/ToggleTextButton.styles';

export interface IToggleTextButton extends StackProps {
  titles: string[];
  links?: string[];
  icons?: IconifyIcon[] | string[];
  activeIndex?: number;
  handleClick?: (index: number) => void;
  activeButtonSx?: SxProps;
  inactiveButtonSx?: SxProps;
  sx?: SxProps;
}

export function ToggleTextButton({
  links,
  titles,
  icons,
  activeIndex,
  handleClick,
  activeButtonSx,
  inactiveButtonSx,
  sx,
  ...rest
}: IToggleTextButton) {
  const theme = useTheme();

  const activeStyle = activeButtonSx ?? activeButtonStyle(theme);
  const inactiveStyle = inactiveButtonSx ?? inactiveButtonStyle(theme);
  return (
    <Stack
      direction="row"
      spacing={1}
      sx={{
        backgroundColor: theme.newPalette.cmp.surfaceSurfaceHighest,
        borderRadius: theme.spacing(5.75),
        p: theme.spacing(0.375),
        ...sx,
      }}
      {...rest}
    >
      {titles.map((title, index) => (
        <FilledButton
          key={`dark-button-${title}`}
          link={links && links[index]}
          icon={icons && icons[index]}
          sx={{
            ...(activeIndex === index ? activeStyle : inactiveStyle),
          }}
          onClick={() => handleClick?.(index)}
        >
          {title}
        </FilledButton>
      ))}
    </Stack>
  );
}

export default ToggleTextButton;
