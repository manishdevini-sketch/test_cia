// react
import React, { ReactNode, useState, forwardRef } from 'react';

// @mui
import {
  Tooltip as MuiTooltip,
  TooltipProps as MuiTooltipProps,
  tooltipClasses,
  Stack,
  IconButton,
  Typography,
  useTheme,
  SxProps,
  Theme,
} from '@mui/material';

// icon
import { Iconify } from 'src/stories/components/Iconify';
import {
  UpVectorIcon,
  DownVectorIcon,
  RightVectorIcon,
  LeftVectorIcon,
} from 'src/icons/vectorIcon';

// components
import { OutlinedButton } from 'src/stories/components/Button';

type TBasePlacement = 'top' | 'bottom' | 'left' | 'right';

export type TPlacement = `${TBasePlacement}-start` | `${TBasePlacement}-end` | TBasePlacement;

type TFilteredPlacement = Exclude<
  TPlacement,
  'left-end' | 'right-end' | 'left-start' | 'right-start'
>;

interface TooltipProps extends MuiTooltipProps {
  title: string | ReactNode;
  description?: string | ReactNode;
  placement?: TPlacement;
  filteredPlacement?: TFilteredPlacement;
  size?: 'large' | 'medium' | 'small' | 'extra-small';
  iconContent?: string;
  buttonLabel?: string;
  onButtonClick?: () => void;
  darkmode?: boolean;
  sx?: SxProps;
  buttonSx?: SxProps;
  tooltipSx?: SxProps;
  slotPlaceholder?: ReactNode;
  slotSx?: SxProps;
  arrow?: boolean;
  formatButtonText?: boolean;
}

export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(
  (
    {
      title,
      description,
      size = 'small',
      placement = 'bottom',
      filteredPlacement = 'bottom',
      iconContent,
      buttonLabel,
      onButtonClick,
      darkmode,
      children,
      sx,
      buttonSx,
      tooltipSx,
      slotPlaceholder,
      slotSx,
      arrow = true,
      formatButtonText,
      ...props
    },
    ref
  ) => {
    const theme = useTheme();
    const [selectedPlacement, setSelectedPlacement] = useState('bottom');

    const toolTipStyles = {
      large: {
        title: {
          fontSize: theme.spacing(1.75),
          fontWeight: 400,
          lineHeight: '120%',
        },
        description: {
          fontSize: theme.spacing(1.75),
          fontWeight: 400,
          lineHeight: '120%',
        },
        body: {
          padding: theme.spacing(2),
          borderRadius: theme.spacing(1),
        },
        placementTop: {
          tooltip: {
            inset: selectedPlacement.includes('start')
              ? theme.spacing(0, 0, 0, -2)
              : selectedPlacement.includes('end')
                ? theme.spacing(0, 0, 0, 2)
                : 0,
          },
          arrow: {
            marginBottom: theme.spacing(-2),
            padding: theme.spacing(0, 2),
          },
        },
        placementBottom: {
          tooltip: {
            inset: selectedPlacement.includes('start')
              ? theme.spacing(0, 0, 0, -2)
              : selectedPlacement.includes('end')
                ? theme.spacing(0, 0, 0, 2)
                : 0,
          },
          arrow: {
            marginTop: theme.spacing(-2),
            padding: theme.spacing(0, 2),
          },
        },
        placementLeft: {
          tooltip: {
            inset: selectedPlacement.includes('start')
              ? theme.spacing(-2, 0, 0, 0)
              : selectedPlacement.includes('end')
                ? theme.spacing(2, 0, 0, 0)
                : 0,
          },
          arrow: {
            marginRight: theme.spacing(-2),
            width: theme.spacing(2.25),
            padding: theme.spacing(2, 0),
            height: 'auto',
          },
        },
        placementRight: {
          tooltip: {
            inset: selectedPlacement.includes('start')
              ? theme.spacing(-2, 0, 0, 0)
              : selectedPlacement.includes('end')
                ? theme.spacing(2, 0, 0, 0)
                : 0,
          },
          arrow: {
            marginLeft: theme.spacing(-2),
            width: theme.spacing(2.25),
            padding: theme.spacing(2, 0),
            height: 'auto',
          },
        },
      },
      medium: {
        title: {
          ...theme.newTypography.label.medium.m,
        },
        description: {
          color: darkmode ? theme.newPalette.surface[90] : theme.newPalette.neutrals[20],
          ...theme.newTypography.label.regular.s,
        },
        body: {
          padding: theme.spacing(2),
          borderRadius: theme.spacing(1),
          minWidth: theme.spacing(15),
        },
        placementTop: {
          tooltip: {
            inset: selectedPlacement.includes('start')
              ? theme.spacing(0, 0, 0, -1.25)
              : selectedPlacement.includes('end')
                ? theme.spacing(0, 0, 0, 1.25)
                : 0,
          },
          arrow: {
            marginBottom: theme.spacing(-0.75),
            padding: theme.spacing(0, 2),
          },
        },
        placementBottom: {
          tooltip: {
            inset: selectedPlacement.includes('start')
              ? theme.spacing(0, 0, 0, -1.25)
              : selectedPlacement.includes('end')
                ? theme.spacing(0, 0, 0, 1.25)
                : 0,
          },
          arrow: {
            marginTop: theme.spacing(-0.75),
            padding: theme.spacing(0, 2),
          },
        },
        placementLeft: {
          tooltip: {
            inset: selectedPlacement.includes('start')
              ? theme.spacing(-1, 0, 0, 0)
              : selectedPlacement.includes('end')
                ? theme.spacing(1, 0, 0, 0)
                : 0,
          },
          arrow: {
            marginRight: theme.spacing(-0.75),
            padding: theme.spacing(2, 0),
            width: theme.spacing(1),
            height: 'auto',
          },
        },
        placementRight: {
          tooltip: {
            inset: selectedPlacement.includes('start')
              ? theme.spacing(-1, 0, 0, 0)
              : selectedPlacement.includes('end')
                ? theme.spacing(1, 0, 0, 0)
                : 0,
          },
          arrow: {
            marginLeft: theme.spacing(-0.75),
            padding: theme.spacing(2, 0),
            width: theme.spacing(1),
            height: 'auto',
          },
        },
      },
      small: {
        title: {
          ...theme.newTypography.label.regular.s,
          lineHeight: '120%',
        },
        body: {
          padding: theme.spacing(1, 2),
          borderRadius: theme.spacing(1),
        },
        placementTop: {
          tooltip: {
            inset: selectedPlacement.includes('start')
              ? theme.spacing(0, 0, 0, -1.5)
              : selectedPlacement.includes('end')
                ? theme.spacing(0, 0, 0, 1.5)
                : 0,
          },
          arrow: {
            marginBottom: theme.spacing(-0.75),
            padding: theme.spacing(0, 2),
          },
        },
        placementBottom: {
          tooltip: {
            inset: selectedPlacement.includes('start')
              ? theme.spacing(0, 0, 0, -1.5)
              : selectedPlacement.includes('end')
                ? theme.spacing(0, 0, 0, 1.5)
                : 0,
          },
          arrow: {
            marginTop: theme.spacing(-0.75),
            padding: theme.spacing(0, 2),
          },
        },
        placementLeft: {
          tooltip: {},
          arrow: {
            marginRight: theme.spacing(-0.75),
          },
        },
        placementRight: {
          tooltip: {},
          arrow: {
            marginLeft: theme.spacing(-0.75),
          },
        },
      },
      'extra-small': {
        title: {
          ...theme.newTypography.label.medium.s,
        },
        body: {
          padding: theme.spacing(0.5, 2),
          borderRadius: theme.spacing(0.5),
        },

        placementTop: {
          tooltip: {
            inset: selectedPlacement.includes('start')
              ? theme.spacing(0, 0, 0, -1.25)
              : selectedPlacement.includes('end')
                ? theme.spacing(0, 0, 0, 1.25)
                : 0,
          },
          arrow: {
            marginBottom: theme.spacing(-0.75),
            padding: theme.spacing(0, 2),
          },
        },
        placementBottom: {
          tooltip: {
            inset: selectedPlacement.includes('start')
              ? theme.spacing(0, 0, 0, -1.25)
              : selectedPlacement.includes('end')
                ? theme.spacing(0, 0, 0, 1.25)
                : 0,
          },
          arrow: {
            marginTop: theme.spacing(-0.75),
            padding: theme.spacing(0, 2),
          },
        },
        placementLeft: {
          tooltip: {},
          arrow: {
            marginRight: theme.spacing(-0.75),
          },
        },
        placementRight: {
          tooltip: {},
          arrow: {
            marginLeft: theme.spacing(-0.75),
          },
        },
      },
    };

    const arrowIconStyles = {
      large: {
        down: {
          width: theme.spacing(3.5),
          height: theme.spacing(2.25),
        },
        up: {
          width: theme.spacing(3.5),
          height: theme.spacing(2.25),
        },
        left: {
          width: theme.spacing(2.25),
          height: theme.spacing(3.5),
        },
        right: {
          width: theme.spacing(2.25),
          height: theme.spacing(3.5),
        },
      },
      medium: {
        down: {
          width: theme.spacing(1.5),
          height: theme.spacing(1),
        },
        up: {
          width: theme.spacing(1.5),
          height: theme.spacing(1),
        },
        left: {
          width: theme.spacing(1),
          height: theme.spacing(1.5),
        },
        right: {
          width: theme.spacing(1),
          height: theme.spacing(1.5),
        },
      },
      small: {
        down: {
          width: theme.spacing(1.5),
          height: theme.spacing(1),
        },
        up: {
          width: theme.spacing(1.5),
          height: theme.spacing(1),
        },
        left: {
          width: theme.spacing(1),
          height: theme.spacing(1.5),
        },
        right: {
          width: theme.spacing(1),
          height: theme.spacing(1.5),
        },
      },
      'extra-small': {
        down: {
          width: theme.spacing(1.5),
          height: theme.spacing(1),
        },
        up: {
          width: theme.spacing(1.5),
          height: theme.spacing(1),
        },
        left: {
          width: theme.spacing(1),
          height: theme.spacing(1.5),
        },
        right: {
          width: theme.spacing(1),
          height: theme.spacing(1.5),
        },
      },
    };

    const getPlacementArrowIcon = (arrowPlacement, { color }) => {
      switch (arrowPlacement) {
        case 'top-end':
        case 'top-start':
        case 'top':
          return <DownVectorIcon {...arrowIconStyles[size].down} size={size} color={color} />;
        case 'bottom-end':
        case 'bottom-start':
        case 'bottom':
          return <UpVectorIcon {...arrowIconStyles[size].up} size={size} color={color} />;
        case 'right-end':
        case 'right-start':
        case 'right':
          return <LeftVectorIcon {...arrowIconStyles[size].left} size={size} color={color} />;
        case 'left-end':
        case 'left-start':
        case 'left':
          return <RightVectorIcon {...arrowIconStyles[size].right} size={size} color={color} />;
        default:
          return undefined;
      }
    };

    return (
      <MuiTooltip
        ref={ref}
        placement={size === 'small' || size === 'extra-small' ? filteredPlacement : placement}
        PopperProps={{
          sx: {
            '& .MuiTooltip-tooltip': {
              backgroundColor: darkmode ? theme.palette.grey[450] : theme.newPalette.common.white,
              color: darkmode ? theme.newPalette.common.white : theme.palette.grey[450],
              boxShadow: '0px 4px 24px 4px #0000001F',
              ...toolTipStyles[size].body,
              ...tooltipSx,
            },
            '& .MuiTooltip-arrow': {
              color: 'transparent',
              '&::before': {
                content: 'none',
              },
            },
            [`&[data-popper-placement*="bottom"] .${tooltipClasses.arrow}`]: {
              ...toolTipStyles[size].placementBottom.arrow,
            },
            [`&[data-popper-placement*="top"] .${tooltipClasses.arrow}`]: {
              ...toolTipStyles[size].placementTop.arrow,
            },
            [`&[data-popper-placement*="right"] .${tooltipClasses.arrow}`]: {
              ...toolTipStyles[size].placementRight.arrow,
            },
            [`&[data-popper-placement*="left"] .${tooltipClasses.arrow}`]: {
              ...toolTipStyles[size].placementLeft.arrow,
            },

            [`& .${tooltipClasses.tooltipPlacementBottom}`]: {
              ...toolTipStyles[size].placementBottom.tooltip,
            },
            [`& .${tooltipClasses.tooltipPlacementTop}`]: {
              ...toolTipStyles[size].placementTop.tooltip,
            },
            [`& .${tooltipClasses.tooltipPlacementRight}`]: {
              ...toolTipStyles[size].placementRight.tooltip,
            },
            [`& .${tooltipClasses.tooltipPlacementLeft}`]: {
              ...toolTipStyles[size].placementLeft.tooltip,
            },
          } as SxProps<Theme>,
        }}
        slotProps={{
          popper: {
            modifiers: [
              {
                name: 'updatePlacement',
                enabled: true,
                phase: 'afterWrite',
                fn: ({ state }) => {
                  setSelectedPlacement(state.placement);
                },
              },
            ],
          },
          arrow: {
            children: getPlacementArrowIcon(selectedPlacement, {
              color: darkmode ? theme.palette.grey[450] : theme.newPalette.common.white,
            }),
            className: 'MuiTooltip-arrow',
            sx: {
              display: 'flex',
              width: 'auto',
              height: 'auto',
            },
          },
        }}
        title={
          <Stack>
            <Stack
              sx={{
                paddingBottom: size === 'medium' ? theme.spacing(1) : null,
              }}
            >
              {size === 'medium' && iconContent && (
                <IconButton
                  sx={{
                    padding: 0,
                    alignSelf: 'flex-start',
                    '&:hover': { backgroundColor: 'transparent' },
                    ...sx,
                  }}
                >
                  <Iconify
                    color={darkmode ? theme.newPalette.common.white : theme.newPalette.blue[50]}
                    width={16}
                    height={16}
                    icon={`${iconContent}`}
                  />
                </IconButton>
              )}
            </Stack>
            <Stack
              sx={{
                paddingBottom:
                  size === 'large' ? theme.spacing(2) : size === 'medium' ? theme.spacing(1) : null,
              }}
            >
              <Typography
                sx={{
                  color: darkmode ? theme.newPalette.common.white : theme.palette.grey[1800],
                  ...toolTipStyles[size].title,
                  ...sx,
                }}
              >
                {title}
              </Typography>
            </Stack>
            <Stack
              direction="row"
              spacing={size === 'large' ? 11.5 : undefined}
              justifyContent="space-between"
              alignItems="center"
            >
              <Stack
                sx={{
                  paddingBottom: size === 'medium' && slotPlaceholder ? theme.spacing(1) : null,
                }}
              >
                {size !== 'extra-small' && size !== 'small' && description && (
                  <Typography
                    sx={{
                      color: darkmode
                        ? theme.newPalette.common.white
                        : theme.newPalette.neutrals[20],
                      whiteSpace: 'pre-wrap',
                      ...toolTipStyles[size].description,
                      ...sx,
                    }}
                  >
                    {description}
                  </Typography>
                )}
              </Stack>
              <Stack>
                {size === 'large' && buttonLabel && (
                  <OutlinedButton
                    onClick={onButtonClick}
                    formatText={formatButtonText}
                    sx={{
                      border: darkmode
                        ? `1px solid ${theme.newPalette.common.white}`
                        : `1px solid ${theme.palette.grey[450]}`,
                      color: darkmode ? theme.newPalette.common.white : theme.palette.grey[450],
                      fontSize: theme.spacing(1.75),
                      fontWeight: 500,
                      width: theme.spacing(10.75),
                      height: theme.spacing(4),
                      ...buttonSx,
                    }}
                  >
                    {buttonLabel}
                  </OutlinedButton>
                )}
              </Stack>
            </Stack>
            <Stack>
              {size === 'medium' && slotPlaceholder && (
                <Stack sx={{ ...slotSx }}>{slotPlaceholder}</Stack>
              )}
            </Stack>
          </Stack>
        }
        {...props}
        arrow={arrow}
      >
        <span style={{ display: 'inline' }}>{children}</span>
      </MuiTooltip>
    );
  }
);

Tooltip.displayName = 'Tooltip';

export default Tooltip;
