/* eslint-disable consistent-return */
/* eslint-disable default-case-last */
// mui
import { SxProps, useMediaQuery, useTheme } from '@mui/material';

// components
import Pill from '@/stories/components/Display/Pill';

// icons
import { doubleDashedIcon } from 'src/icons/doubleArrowDownIcon';

// constant
import { StatusEnum } from 'src/constants/commonValues';

export interface PillStatusProps {
  status: StatusEnum;
  label: string;
  sxProps?: SxProps;
  pillColor?: string;
  textColor?: string;
  iconColor?: string;
}

export default function PillStatus({
  status = StatusEnum.NoImpact,
  label,
  iconColor,
  sxProps,
  ...props
}: PillStatusProps) {
  const theme = useTheme();

  const getStatusConfig = (statusConfig: StatusEnum) => {
    switch (statusConfig) {
      case StatusEnum.VeryHigh:
        return {
          pillColor: theme.newPalette.grape[30],
          textColor: theme.newPalette.common.white,
          icon: '',
        };
      case StatusEnum.Medium:
        return {
          pillColor: theme.newPalette.grape[70],
          textColor: theme.newPalette.common.white,
          icon: '',
        };
      case StatusEnum.High:
        return {
          pillColor: theme.newPalette.grape[40],
          textColor: theme.newPalette.common.white,
          icon: '',
        };
      case StatusEnum.Low:
        return {
          pillColor: theme.newPalette.grape[80],
          textColor: theme.newPalette.grape[30],
          icon: '',
        };
      case StatusEnum.VeryLow:
        return {
          pillColor: theme.newPalette.grape[90],
          textColor: theme.newPalette.grape[30],
          icon: '',
        };
      case StatusEnum.NoImpact:
        return {
          pillColor: theme.newPalette.neutrals[70],
          textColor: theme.newPalette.common.white,
          icon: doubleDashedIcon,
        };
      // Add more here
    }
  };
  const isMediumScreen = useMediaQuery(theme.breakpoints.between('md', 'lg'));

  return (
    <Pill
      label={label}
      endIcon={getStatusConfig(status)?.icon}
      textColor={getStatusConfig(status)?.textColor}
      pillColor={getStatusConfig(status)?.pillColor}
      size={isMediumScreen ? 'small' : 'medium'}
      sx={{
        ...theme.newTypography.label.medium.s,
        '.MuiChip-deleteIcon': {
          color: iconColor || 'currentcolor',
        },
        svg: {
          color: iconColor || 'currentcolor',
        },
        ...sxProps,
      }}
      {...props}
    />
  );
}
