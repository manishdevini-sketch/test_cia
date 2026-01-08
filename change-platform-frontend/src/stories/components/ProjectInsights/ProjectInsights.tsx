'use client';

// react
import { ReactNode } from 'react';

// @mui
import { Box, Chip, Stack, SxProps, Theme, Typography, useTheme } from '@mui/material';

// types
import { InsightsCardData } from 'src/@types/project';

// components
import { Iconify } from 'src/stories/components/Iconify';
import { OutlinedButton, IOutlinedButton } from 'src/stories/components/Button';

// redux
import { useDispatch } from 'react-redux';

export enum ProjectInsightsSize {
  SMALL = 'small',
  LARGE = 'large',
}

export interface IProjectInsights {
  cardData: InsightsCardData;
  label?: string;
  size?: ProjectInsightsSize;
  sx?: SxProps;
  link?: string | null;
  defaultLink?: string;
  hideActionButton?: boolean;
  actionButtonIcon?: string;
  startIcon?: boolean;
  handleRedirect?: (id: string) => void;
  ctaLabelSx?: SxProps;
  programId?: string;
  useCopilotStyle?: boolean;
  children?: ReactNode;
  chipSx?: SxProps;
  iconSx?: SxProps;
  actionButtonProps?: IOutlinedButton;
  altText?: string;
  horizontalButtonAlignment?: boolean;
  stakeholderGroupAtRisk?: string;
  disabled?: boolean;
  onClick?: () => void; // Add onClick property
}

export default function ProjectInsights({
  cardData,
  label,
  size = ProjectInsightsSize.LARGE,
  sx,
  link,
  defaultLink,
  handleRedirect,
  hideActionButton = false,
  actionButtonIcon,
  startIcon,
  useCopilotStyle = false,
  children,
  iconSx,
  actionButtonProps,
  altText,
  horizontalButtonAlignment = false,
  stakeholderGroupAtRisk,
  disabled,
  onClick,
}: IProjectInsights) {
  const dispatch = useDispatch();

  const theme = useTheme();
  if (!cardData) {
    return <Typography>No Data</Typography>;
  }

  /* TODO: Once all API integration is done, we can remove ctaLabel here since it's a dynamic data */
  const {
    id,
    title,
    description,
    actionButtonTitle,
    icon,
    statusDescription,
    color,
    ctaLabel,
    iconColor,
    ariaLabel,
  } = cardData;
  let titleTypography =
    size === ProjectInsightsSize.LARGE
      ? theme.newTypography.title.h3
      : theme.newTypography.title.h5;
  let chipTypography =
    size === ProjectInsightsSize.LARGE
      ? theme.newTypography.label.semibold.s
      : theme.newTypography.caption.regular;
  const ctaBtnStyle = useCopilotStyle
    ? {
        ...theme.newTypography.caption.regular,
        fontWeight: 500,
        borderColor: theme.newPalette.neutrals[70],
        color: theme.newPalette.neutrals[30],
      }
    : horizontalButtonAlignment
      ? { marginLeft: theme.spacing(1.5) }
      : { marginTop: theme.spacing(3) };
  const ctaBtnIconStyle = useCopilotStyle
    ? { width: '12px', height: '12px', marginLeft: '-4px' }
    : {};
  const ctaBtnStackStyle: SxProps<Theme> = useCopilotStyle
    ? { marginLeft: '5px' }
    : horizontalButtonAlignment
      ? {}
      : { width: '100%', flexDirection: 'row' };

  function getColorForCards(keyColor: string) {
    const colorMap = {
      blue: theme.newPalette.primary.main,
      lightBlue: theme.newPalette.blue[90],
      darkBlue: theme.newPalette.blue[30],
      green: theme.newPalette.success[30],
      purple: theme.newPalette.grape[60],
      red: theme.newPalette.alert[50],
      lightRed: theme.newPalette.alert[90],
      darkRed: theme.newPalette.alert[100],
      primaryRed: theme.newPalette.alert[40],
      secondaryPurple: theme.newPalette.grape[40],
      grey: theme.newPalette.neutrals[20],
    };

    return colorMap[keyColor] || theme.newPalette.common.black;
  }

  if (useCopilotStyle) {
    titleTypography = theme.newTypography.body.regular.m;
    chipTypography = theme.newTypography.caption.semibold;
  }

  const isOverdue = statusDescription?.toLowerCase().includes('overdue');
  let pillColor;
  let textColor;

  if (statusDescription && isOverdue) {
    pillColor = 'lightRed';
    textColor = 'darkRed';
  } else {
    pillColor = 'lightBlue';
    textColor = 'darkBlue';
  }

  return (
    <Stack
      flexDirection="column"
      p={size === ProjectInsightsSize.LARGE ? 4 : 2.5}
      sx={{
        borderRadius:
          size === ProjectInsightsSize.LARGE
            ? theme.newPalette.borderRadius.cardBorderRadius
            : theme.spacing(1.5),
        backgroundColor: theme.newPalette.surface[96],
        rowGap: 2,
        ...sx,
      }}
      onMouseEnter={handleRedirect ? () => handleRedirect(id) : undefined}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={0.3}>
        <Iconify
          icon={icon as string}
          sx={{
            color: getColorForCards((iconColor || color) as string),
            fontSize: theme.newTypography.title.h2,
            transformOrigin: 'center',
            width: size === ProjectInsightsSize.LARGE ? theme.spacing(3.5) : theme.spacing(3),
            height: size === ProjectInsightsSize.LARGE ? theme.spacing(3.5) : theme.spacing(3),
            ...iconSx,
          }}
        />
        {statusDescription && (
          <Chip
            label={statusDescription}
            sx={{
              color:
                getColorForCards(textColor as string) ||
                getColorForCards(pillColor || (iconColor as string)),
              backgroundColor: pillColor
                ? getColorForCards(pillColor as string)
                : getColorForCards(iconColor as string),
              borderRadius: theme.newPalette.borderRadius.cardBorderRadius,
              ...chipTypography,
            }}
          />
        )}
      </Stack>
      <Stack rowGap={size === ProjectInsightsSize.LARGE ? theme.spacing(2) : theme.spacing(1)}>
        <Typography
          sx={{
            overflowWrap: 'anywhere',
            ...titleTypography,
          }}
        >
          {title}
        </Typography>
        {description && (
          <Box
            sx={{
              ...(size === ProjectInsightsSize.LARGE
                ? { ...theme.newTypography.body.regular.m }
                : { ...theme.newTypography.label.regular.s }),
              color: theme.newPalette.neutrals[30],
            }}
          >
            {description}
          </Box>
        )}
      </Stack>
      {/* TODO: Once all API integration is done, we can remove ctaLabel here since it's a dynamic data */}
      {ctaLabel || label || !hideActionButton ? (
        <Stack
          sx={{
            justifyContent: horizontalButtonAlignment
              ? 'space-between'
              : { xl: 'space-between', lg: 'flex-start', md: 'flex-start' },
            alignItems: useCopilotStyle ? 'flex-end' : 'flex-start',
            flexDirection: horizontalButtonAlignment ? 'row' : useCopilotStyle ? 'row' : 'column',
          }}
        >
          <Typography
            sx={{
              color: getColorForCards(color as string),

              /* New Logic for bold when a number as displayed. Deleted old logic for now with cardCtaLabelSmall, because new design does not include
                 smaller font-size & old cardCtaLabelSmall font size is larger then new insightsCardsLabel */

              ...(!Number.isNaN(Number(ctaLabel || label))
                ? { ...theme.newTypography.label.medium.xl }
                : { ...theme.newTypography.label.regular.l }),
              wordBreak: 'break-word',
              whiteSpace: 'pre-line',
            }}
          >
            {ctaLabel || label}
          </Typography>
          {!hideActionButton && link && (
            <Stack justifyContent="flex-end" sx={ctaBtnStackStyle}>
              <OutlinedButton
                {...actionButtonProps}
                link={link || defaultLink}
                endIcon={startIcon ? undefined : actionButtonIcon}
                icon={startIcon ? actionButtonIcon : undefined}
                sx={ctaBtnStyle}
                iconSx={ctaBtnIconStyle}
                size={'small'}
                aria-label={ariaLabel || altText}
                onClick={() => onClick && onClick()}
                disabled={disabled}
              >
                {actionButtonTitle}
              </OutlinedButton>
            </Stack>
          )}
        </Stack>
      ) : null}
      {children}
    </Stack>
  );
}
