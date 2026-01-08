'use client';

// mui
import { Chip, SxProps, styled, useMediaQuery, useTheme } from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';
import { Tooltip } from 'src/stories/components/Tooltip';
import { IconifyIcon } from '@iconify/react';

// constant
import { SIZES, Sentiment, StatusEnum } from 'src/constants/commonValues';

export interface IPill {
  label?: string | Array<string>;
  size?: string;
  pillColor?: string;
  textColor?: string;
  startIcon?: string;
  endIcon?: string | IconifyIcon;
  sx?: SxProps;
}

const Pill = ({ label, size, pillColor, textColor, startIcon, endIcon, sx }: IPill) => {
  const theme = useTheme();

  function getDefaultColorBasedLabel(chipLabel: string) {
    let chipTheme = {
      backgroundColor: theme.newPalette.grey[90],
      color: theme.newPalette.grey[30],
    };

    let [chipBackgroundColor, chipColor] = [chipTheme.backgroundColor, chipTheme.color];

    switch (chipLabel?.toLowerCase()) {
      case StatusEnum.VeryLow:
        [chipBackgroundColor, chipColor] = [theme.newPalette.alert[90], theme.newPalette.alert[30]];
        break;
      case SIZES.MEDIUM:
        [chipBackgroundColor, chipColor] = [theme.newPalette.teal[90], theme.newPalette.teal[30]];
        break;
      case StatusEnum.High:
        [chipBackgroundColor, chipColor] = [
          theme.newPalette.purple[90],
          theme.newPalette.purple[30],
        ];
        break;
      case StatusEnum.VeryHigh:
        [chipBackgroundColor, chipColor] = [theme.newPalette.grape[90], theme.newPalette.grape[30]];
        break;
      case Sentiment.TBD:
        [chipBackgroundColor, chipColor] = [theme.newPalette.grape[80], theme.newPalette.grape[30]];
        break;
      case Sentiment.NEGATIVE:
        [chipBackgroundColor, chipColor] = [
          theme.newPalette.alert[90],
          theme.newPalette.alert[100],
        ];
        break;
      case Sentiment.NEUTRAL:
        [chipBackgroundColor, chipColor] = [theme.newPalette.teal[85], theme.newPalette.teal[30]];
        break;
      case Sentiment.POSITIVE:
        [chipBackgroundColor, chipColor] = [theme.newPalette.grape[95], theme.newPalette.grape[40]];
        break;
      default:
    }

    chipTheme = {
      backgroundColor: chipBackgroundColor,
      color: chipColor,
    };

    return chipTheme;
  }
  const isMediumScreen = useMediaQuery(theme.breakpoints.between('md', 'lg'));
  function getColorForChip(color: string) {
    const colorMap = {
      blue: theme.newPalette.blue[90],
      pillBlue: theme.newPalette.blue[30],
      success: theme.newPalette.success[90],
      green: theme.newPalette.success[30],
      warning: theme.newPalette.warning.yellow[90],
      brown: theme.newPalette.warning.yellow[30],
      alert: theme.newPalette.alert[90],
      lightRed: theme.newPalette.alert[30],
      lightGrape: theme.newPalette.grape[90],
      grape: theme.newPalette.grape[30],
      lightPurple: theme.newPalette.purple[90],
      purple: theme.newPalette.purple[30],
      // TODO: Changed the palette to newPalette if the color is existing in newPalette.
      lightTeal: theme.palette.cmp.teal[400],
      teal: theme.newPalette.teal[30],
      select: theme.newPalette.grey[90],
      white: theme.newPalette.common.white,
      grey: theme.newPalette.grey[30],
    };
    return colorMap[color] ?? color;
  }

  let margin = '0';
  if (startIcon && endIcon) {
    margin = `0 ${theme.spacing(0.5)}`;
  } else if (startIcon) {
    margin = `0 0 0 ${theme.spacing(0.5)}`;
  } else if (endIcon) {
    margin = `0 ${theme.spacing(0.5)} 0 0`;
  }

  let chipStyles;
  let iconStyles;

  switch (size) {
    case SIZES.MEDIUM:
      chipStyles = {
        ...theme.newTypography.label.medium.s,
        fontWeight: theme.newTypography.caption.semibold.fontWeight,
        padding: theme.spacing(0.75, 1.5),
        maxHeight: '28px',
      };
      iconStyles = {
        margin: 0,
        color: getColorForChip(textColor as string),
        width: 16,
        height: 16,
      };
      break;
    case SIZES.SMALL:
      chipStyles = {
        ...theme.newTypography.caption.semibold,
        padding: theme.spacing(0.5, 1.25),
        maxHeight: '20px',
      };
      iconStyles = {
        margin: 0,
        color: getColorForChip(textColor as string),
        width: 12,
        height: 12,
      };
      break;
    default:
      chipStyles = {
        ...theme.newTypography.label.medium.s,
        fontWeight: theme.newTypography.caption.semibold.fontWeight,
        padding: theme.spacing(1, 1.75),
        maxHeight: '28px',
      };
  }

  const StyledChip = styled(Chip)(() => ({
    ...chipStyles,
    '& .MuiChip-label': {
      padding: 0,
      margin,
      fontSize: isMediumScreen ? '12px' : '14px',
      fontWeight: '600',
      fontFamily: 'Graphik',
    },
    '& .MuiChip-icon': {
      ...iconStyles,
    },
    '& .MuiChip-deleteIcon': {
      ...iconStyles,
      '&:hover': {
        color: getColorForChip(textColor as string),
        cursor: 'default',
      },
    },
    lineHeight: 'normal',
    borderRadius: theme.spacing(4),
    backgroundColor: pillColor
      ? getColorForChip(pillColor as string)
      : getDefaultColorBasedLabel(label as string).backgroundColor,
    color: textColor
      ? getColorForChip(textColor as string)
      : getDefaultColorBasedLabel(label as string).color,
  }));

  return typeof label === 'string' && label.length > 24 ? (
    <Tooltip title={label} filteredPlacement="top-end" arrow size="small">
      <StyledChip
        sx={{
          '.MuiChip-label': {
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: '226px',
          },
          ...sx,
        }}
        label={label || 'Select'}
        icon={<Iconify icon={startIcon || ''} />}
        onDelete={() => {}}
        deleteIcon={<Iconify icon={endIcon || ''} />}
      />
    </Tooltip>
  ) : (
    <StyledChip
      sx={{
        ...sx,
      }}
      label={label || 'Select'}
      icon={<Iconify icon={startIcon || ''} />}
      onDelete={() => {}}
      deleteIcon={<Iconify icon={endIcon || ''} />}
    />
  );
};

export default Pill;
